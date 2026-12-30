import axios from "axios";
import OrderModel from "../models/order.model.js";
import mongoose from "mongoose";
import { publishToQueue } from "../broker/broker.js";

const CART_SERVICE_URL = process.env.CART_SERVICE_URL || "http://localhost:3002";
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || "http://localhost:3001";
const SERVICE_TIMEOUT_MS = Number(process.env.SERVICE_REQUEST_TIMEOUT_MS || 5000);

export const createOrderController = async (req, res) => {
    try {
        const user = req.user;
        const token = req.cookies?.token || req.headers?.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        }

        const { shippingAddress } = req.body;

        // 1. Fetch user's cart from Cart Service (Prevents Client-Side Tampering)
        const cartResponse = await axios.get(`${CART_SERVICE_URL}/api/cart`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            timeout: SERVICE_TIMEOUT_MS,
        });

        const cartItems = cartResponse.data.cart?.items;
        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                error: { message: "Cart is empty. Cannot create order." },
            });
        }

        // 2. Fetch authoritative price and stock from Product Service in a single batch call
        const productIds = cartItems.map((item) => item.productId);
        const productBatchResponse = await axios.post(
            `${PRODUCT_SERVICE_URL}/api/products/batch`,
            { ids: productIds },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                timeout: SERVICE_TIMEOUT_MS,
            },
        );
        const products = productBatchResponse.data?.data?.products || [];

        // Seller ke hisaab se items group karo taaki har seller ka alag order bane
        const groupsBySeller = new Map();
        for (const cartItem of cartItems) {
            const product = products.find((p) => p._id.toString() === cartItem.productId.toString());

            if (!product) {
                throw new Error(`Product not found: ${cartItem.productId}`);
            }

            if (product.stock !== undefined && product.stock !== null && product.stock < cartItem.quantity) {
                throw new Error(`Product ${product.title} is out of stock`);
            }

            const sellerKey = String(product.seller || "default");
            const unitPrice = product.price.amount;
            const group = groupsBySeller.get(sellerKey) || { subtotal: 0, items: [] };
            group.subtotal += unitPrice * cartItem.quantity;
            group.items.push({
                productId: cartItem.productId,
                quantity: cartItem.quantity,
                price: {
                    amount: unitPrice,
                    currency: product.price.currency || "INR",
                },
            });
            groupsBySeller.set(sellerKey, group);
        }

        // 3 & 4. Har seller group ke liye alag order create aur save karo
        const orders = [];
        for (const { subtotal, items } of groupsBySeller.values()) {
            const tax = Math.round(subtotal * 0.18);
            const shippingCharges = subtotal > 1000 ? 0 : 50;
            const totalAmount = subtotal + tax + shippingCharges;

            const order = new OrderModel({
                user: user.id || user._id,
                shippingAddress,
                items,
                status: "pending",
                totalAmount,
                tax,
                shippingCharges,
            });
            await order.save();
            orders.push(order);
        }

        // Order create hone ke baad user ka cart empty karo
        try {
            await axios.delete(`${CART_SERVICE_URL}/api/cart`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: SERVICE_TIMEOUT_MS,
            });
        } catch (clearErr) {
            console.warn("Could not clear cart after order creation:", clearErr.message);
        }

        await Promise.all(orders.map((order) => publishToQueue("ORDER_SELLER_DASHBOARD.ORDER_CREATED", order)));

        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            data: { order: orders[0], orders },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};

export const getUserOrdersController = async (req, res) => {
    try {
        const user = req.user;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const orders = await OrderModel.find({ user: user.id || user._id })
            //-1 shows latest orders first, 1 shows oldest orders first
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const totalOrders = await OrderModel.countDocuments({ user: user.id || user._id });

        return res.status(200).json({
            success: true,
            message: "User orders fetched successfully",
            orders,
            meta: {
                total: totalOrders,
                page,
                limit,
                totalPages: Math.ceil(totalOrders / limit),
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};

export const getSellerOrdersController = async (req, res) => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
        const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
        const productRes = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/seller?limit=100`, {
            headers: authHeaders,
        });
        const sellerProducts = productRes.data?.products || [];
        if (sellerProducts.length === 0) {
            return res.status(200).json({ success: true, orders: [] });
        }

        const productIds = sellerProducts.map((p) => p._id);
        const orders = await OrderModel.find({ "items.productId": { $in: productIds } })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({ success: true, orders });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};

export const getOrderByIdController = async (req, res) => {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid order ID" },
        });
    }

    try {
        // Buyer isolation: sirf us user ka order fetch karo jisne request ki hai
        const order = await OrderModel.findOne({ _id: orderId, user: req.user.id });

        if (!order) {
            // Order exists but belongs to someone else → 403, doesn't exist → 404
            const exists = await OrderModel.exists({ _id: orderId });
            if (exists) {
                return res.status(403).json({ success: false, error: { message: "Forbidden" } });
            }
            return res.status(404).json({
                success: false,
                error: { message: "Order not found" },
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order fetched successfully",
            order,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};

export const deleteOrderController = async (req, res) => {
    const user = req.user;
    const { orderId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid order ID" },
        });
    }

    try {
        const order = await OrderModel.findOne({ _id: orderId, user: user.id || user._id });

        if (!order) {
            const exists = await OrderModel.exists({ _id: orderId });
            if (exists) {
                return res.status(403).json({ success: false, error: { message: "Forbidden" } });
            }
            return res.status(404).json({
                success: false,
                error: { message: "Order not found" },
            });
        }

        if (order.status !== "pending" && order.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                error: { message: "Order is already cancelled or cannot be cancelled" },
            });
        }

        order.status = "canceled";
        order.canceledAt = new Date();
        await order.save();
        await publishToQueue("ORDER_SELLER_DASHBOARD.ORDER_STATUS_UPDATED", {
            orderId: order._id,
            status: order.status,
        });

        return res.status(200).json({
            success: true,
            message: "Order canceled successfully",
            order,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};

export const updateOrderAddressController = async (req, res) => {
    const user = req.user;
    const { orderId } = req.params;
    const { shippingAddress } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid order ID" },
        });
    }
    try {
        const order = await OrderModel.findOne({ _id: orderId, user: user.id || user._id });

        if (!order) {
            const exists = await OrderModel.exists({ _id: orderId });
            if (exists) {
                return res.status(403).json({ success: false, error: { message: "Forbidden" } });
            }
            return res.status(404).json({
                success: false,
                error: { message: "Order not found" },
            });
        }

        if (order.status !== "pending" && order.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                error: { message: "Order is already processed or cannot be updated" },
            });
        }

        order.shippingAddress = {
            street: shippingAddress.street,
            city: shippingAddress.city,
            state: shippingAddress.state,
            pincode: shippingAddress.pincode,
            country: shippingAddress.country,
        };
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order address updated successfully",
            order,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};

const ALLOWED_STATUSES = ["confirmed", "shipped", "delivered"];

export const updateOrderStatusController = async (req, res) => {
    const { orderId } = req.params;
    const nextStatus = String(req.body?.status || "").toLowerCase();

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid order ID" },
        });
    }

    if (!ALLOWED_STATUSES.includes(nextStatus)) {
        return res.status(400).json({
            success: false,
            error: { message: "Status must be confirmed, shipped, or delivered" },
        });
    }

    try {
        const order = await OrderModel.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                error: { message: "Order not found" },
            });
        }

        const role = String(req.user?.roles || req.user?.role || "").toUpperCase();
        const userId = String(req.user?.id || req.user?._id);
        const isSellerOrAdmin = role === "SELLER" || role === "ADMIN";

        // Buyer sirf apna pending order payment verify hone par "confirmed" kar sakta hai
        if (!isSellerOrAdmin) {
            const isOwner = order.user.toString() === userId;
            if (!isOwner || nextStatus !== "confirmed") {
                return res.status(403).json({
                    success: false,
                    error: { message: "Forbidden" },
                });
            }

            if (order.status !== "pending") {
                return res.status(400).json({
                    success: false,
                    error: { message: "Only pending orders can be confirmed" },
                });
            }

            // Verify payment status from payment service before confirming order
            const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
            const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
            const paymentServiceUrl = process.env.PAYMENT_SERVICE_URL || "http://localhost:3004";
            try {
                const paymentRes = await axios.get(`${paymentServiceUrl}/api/payments/order/${orderId}`, {
                    headers: authHeaders,
                });
                if (paymentRes.data?.payment?.status !== "completed") {
                    return res.status(402).json({
                        success: false,
                        error: { message: "Payment must be completed before confirming order" },
                    });
                }
            } catch {
                return res.status(402).json({
                    success: false,
                    error: { message: "Payment must be completed before confirming order" },
                });
            }
        } else if (role === "SELLER") {
            // Seller sirf unhi orders ka status badal sakta hai jisme uska product ho
            const productIds = (order.items || []).map((item) => item.productId);
            if (productIds.length === 0) {
                return res.status(403).json({
                    success: false,
                    error: { message: "Forbidden! You can only update orders containing your products" },
                });
            }

            try {
                const batchRes = await axios.post(`${PRODUCT_SERVICE_URL}/api/products/batch`, { ids: productIds });
                const products = batchRes.data?.data?.products || [];
                const uniqueProductCount = new Set(productIds.map(String)).size;
                const ownsAllProducts =
                    products.length === uniqueProductCount && products.every((p) => String(p.seller) === userId);

                if (!ownsAllProducts) {
                    const ownsAny = products.some((p) => String(p.seller) === userId);
                    return res.status(403).json({
                        success: false,
                        error: {
                            message: ownsAny
                                ? "Forbidden! Mixed-seller orders can only be updated by an admin"
                                : "Forbidden! You can only update orders containing your products",
                        },
                    });
                }
            } catch {
                return res.status(502).json({
                    success: false,
                    error: { message: "Failed to verify seller ownership for this order" },
                });
            }
        }

        if (nextStatus === "shipped") {
            order.deliveryOtp = String(Math.floor(100000 + Math.random() * 900000));
        }

        if (nextStatus === "delivered") {
            const submittedOtp = String(req.body?.otp || "").trim();
            if (!order.deliveryOtp || submittedOtp !== order.deliveryOtp) {
                return res.status(400).json({
                    success: false,
                    error: { message: "Invalid delivery OTP" },
                });
            }
            order.deliveryOtp = null;
        }

        order.status = nextStatus;
        await order.save();

        await publishToQueue("ORDER_SELLER_DASHBOARD.ORDER_STATUS_UPDATED", {
            orderId: order._id,
            status: order.status,
        });

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Internal Server Error" },
        });
    }
};
