import "dotenv/config";
import axios from "axios";
import mongoose from "mongoose";
import { PaymentModel } from "../models/payment.model.js";
import razorpay from "../config/razorpay.js";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils.js";
import { publishToQueue } from "../broker/broker.js";

export const createPaymentController = async (req, res) => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
        const orderId = req.params.orderId;
        const orderResponse = await axios.get(`http://localhost:3003/api/orders/${orderId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const totalAmount = orderResponse.data.order.totalAmount;
        const currency = orderResponse.data.order.currency || "INR";

        // Razorpay amount paise mein leta hai (rupees * 100)
        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(totalAmount * 100),
            currency,
            receipt: `receipt_${orderId}`,
        });

        const payment = await PaymentModel.create({
            order: orderId,
            razorpay_order_id: razorpayOrder.id,
            user: req.user.id || req.user._id,
            amount: totalAmount,
            currency,
            status: "pending",
        });

        await publishToQueue("PAYMENT_NOTIFICATION.PAYMENT_INITIATED", {
            email: req.user.email,
            orderId: payment.order,
            paymentId: payment._id,
            amount: payment.amount,
            currency: payment.currency,
            fullname: req.user.fullname || req.user.username || "Customer",
        });

        await publishToQueue("PAYMENT_SELLER_DASHBOARD.PAYMENT_INITIATED", payment);

        return res.status(201).json({
            success: true,
            message: "Payment initialized successfully",
            payment,
        });
    } catch (error) {
        console.error("Error creating payment:", error);
        return res.status(500).json({ success: false, error: { message: error.message || "Internal server error" } });
    }
};

export const verifyPaymentController = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret) {
            return res
                .status(500)
                .json({ success: false, error: { message: "Razorpay secret key is not configured" } });
        }

        const isValid = validatePaymentVerification(
            {
                order_id: razorpay_order_id,
                payment_id: razorpay_payment_id,
            },
            razorpay_signature,
            secret,
        );
        if (!isValid) {
            return res.status(400).json({ success: false, message: "Invalid payment signature" });
        }

        const payment = await PaymentModel.findOne({ razorpay_order_id, status: "pending" });

        if (!payment) {
            return res.status(404).json({ success: false, message: "Payment not found or already verified" });
        }

        payment.razorpay_payment_id = razorpay_payment_id;
        payment.razorpay_signature = razorpay_signature;
        payment.status = "completed";

        await payment.save();

        // payment.amount pehle se rupees me hai, divide by 100 nahi karna
        await publishToQueue("PAYMENT_NOTIFICATION.PAYMENT_COMPLETED", {
            email: req.user.email,
            orderId: payment.order,
            paymentId: payment._id,
            amount: payment.amount,
            currency: payment.currency,
            fullname: req.user.fullname || req.user.username || "Customer",
        });

        await publishToQueue("PAYMENT_SELLER_DASHBOARD.PAYMENT_COMPLETED", payment);

        // Order ke items fetch karke product service ko stock decrement event bhejo + order confirmed mark karo
        try {
            const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
            const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
            const [orderRes] = await Promise.all([
                axios.get(`http://localhost:3003/api/orders/${payment.order}`, { headers: authHeaders }),
                axios.patch(
                    `http://localhost:3003/api/orders/${payment.order}/status`,
                    { status: "confirmed" },
                    { headers: authHeaders },
                ),
            ]);
            const items = orderRes.data?.order?.items ?? orderRes.data?.data?.order?.items ?? [];
            if (items.length > 0) {
                await Promise.all([
                    publishToQueue("PAYMENT_PRODUCT.PAYMENT_COMPLETED", {
                        orderId: payment.order,
                        items,
                    }),
                    publishToQueue("PAYMENT_SELLER_DASHBOARD.STOCK_DECREMENTED", {
                        orderId: payment.order,
                        items,
                    }),
                ]);
            }
        } catch (stockErr) {
            console.warn("Could not update order/stock after payment:", stockErr.message);
        }

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            payment,
        });
    } catch (error) {
        console.error("Error verifying payment:", error);
        await publishToQueue("PAYMENT_NOTIFICATION.PAYMENT_FAILED", {
            email: req.user?.email,
            paymentId: req.body?.razorpay_payment_id || "N/A",
            orderId: req.body?.razorpay_order_id || "N/A",
            error: error.message || "Payment verification failed",
            fullname: req.user?.username || "Customer",
        });
        return res.status(500).json({ success: false, error: { message: error.message || "Internal server error" } });
    }
};

export const getPaymentByIdController = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid payment ID format" },
        });
    }

    try {
        const payment = await PaymentModel.findById(id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: { message: "Payment record not found" },
            });
        }

        const currentUser = req.user;
        const currentUserId = currentUser.id || currentUser._id;
        const userRoles = currentUser.role || currentUser.roles || [];
        const isAdmin = Array.isArray(userRoles)
            ? userRoles.map((r) => String(r).toUpperCase()).includes("ADMIN")
            : String(userRoles).toUpperCase() === "ADMIN";

        // RBAC check: Sirf payment owner ya admin access kar sakta hai
        if (!isAdmin && payment.user.toString() !== currentUserId.toString()) {
            return res.status(403).json({
                success: false,
                error: { message: "Forbidden! You do not have permission to view this payment" },
            });
        }

        return res.status(200).json({
            success: true,
            payment,
        });
    } catch (error) {
        console.error("Error fetching payment:", error);
        return res.status(500).json({ success: false, error: { message: error.message || "Internal server error" } });
    }
};

export const getPaymentByOrderIdController = async (req, res) => {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid order ID format" },
        });
    }

    try {
        // Latest payment record nikalo order ke liye
        const payment = await PaymentModel.findOne({ order: orderId }).sort({ createdAt: -1 });

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: { message: "Payment record not found" },
            });
        }

        const currentUser = req.user;
        const currentUserId = currentUser.id || currentUser._id;
        const userRoles = currentUser.role || currentUser.roles || [];
        const isAdmin = Array.isArray(userRoles)
            ? userRoles.map((r) => String(r).toUpperCase()).includes("ADMIN")
            : String(userRoles).toUpperCase() === "ADMIN";

        if (!isAdmin && payment.user.toString() !== currentUserId.toString()) {
            return res.status(403).json({
                success: false,
                error: { message: "Forbidden! You do not have permission to view this payment" },
            });
        }

        return res.status(200).json({
            success: true,
            payment,
        });
    } catch (error) {
        console.error("Error fetching payment by order:", error);
        return res.status(500).json({ success: false, error: { message: error.message || "Internal server error" } });
    }
};
