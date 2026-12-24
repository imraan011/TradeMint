import mongoose from "mongoose";
import axios from "axios";
import CartModel from "../models/cart.model.js";

async function checkProductStock(productId, desiredQty) {
    const res = await axios.get(`http://localhost:3001/api/products/${productId}`);
    const product = res.data?.productData ?? res.data?.data?.product ?? res.data;
    if (!product) return { ok: false, status: 404, message: "Product not found" };
    if (product.stock !== undefined && product.stock !== null && desiredQty > product.stock) {
        return {
            ok: false,
            status: 400,
            message: product.stock <= 0 ? "Product is out of stock" : `Only ${product.stock} left in stock`,
        };
    }
    return { ok: true, price: Number(product.price?.amount ?? product.price ?? 0) };
}

function calculateTotalAmount(items) {
    return items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);
}

export async function getCartController(req, res) {
    try {
        const userId = req.user?.id || req.user?._id;

        const cart = await CartModel.findOne({ user: userId });

        if (!cart || !cart.items || cart.items.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Cart is empty",
                data: {
                    cart: {
                        items: [],
                        totalAmount: 0,
                        totalItems: 0,
                        totalQuantity: 0,
                    },
                },
            });
        }

        const totalItems = cart.items.length;
        const totalQuantity = cart.items.reduce((total, item) => total + item.quantity, 0);

        return res.status(200).json({
            success: true,
            message: "Cart retrieved successfully",
            cart: {
                _id: cart._id,
                user: cart.user,
                items: cart.items,
                totalAmount: cart.totalAmount || 0,
                totalItems,
                totalQuantity,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Failed to retrieve cart" },
        });
    }
}

export async function addToCartController(req, res) {
    try {
        const { productId } = req.body;
        const quantity = Number(req.body.quantity ?? req.body.qty);

        // JWT payload se user id nikalo — id ya _id dono support karo
        const userId = req.user?.id || req.user?._id;

        let cart = await CartModel.findOne({ user: userId });

        if (!cart) {
            cart = new CartModel({
                user: userId,
                items: [],
                totalAmount: 0,
            });
        }

        const existingItemIndex = cart.items.findIndex((item) => item.productId.toString() === productId);
        const nextQty = existingItemIndex >= 0 ? cart.items[existingItemIndex].quantity + quantity : quantity;

        const stockCheck = await checkProductStock(productId, nextQty);
        if (!stockCheck.ok) {
            return res.status(stockCheck.status).json({
                success: false,
                error: { message: stockCheck.message },
            });
        }

        if (existingItemIndex >= 0) {
            cart.items[existingItemIndex].quantity = nextQty;
            cart.items[existingItemIndex].price = stockCheck.price;
        } else {
            cart.items.push({ productId, quantity, price: stockCheck.price });
        }

        cart.totalAmount = calculateTotalAmount(cart.items);
        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Item added to cart successfully",
            data: { cart },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Failed to add item to cart" },
        });
    }
}

export async function updateCartItemController(req, res) {
    try {
        const productId = req.params.productId || req.body?.productId;
        const quantity = Number(req.body.quantity ?? req.body.qty);

        // JWT payload se user id nikalo — id ya _id dono support karo
        const userId = req.user?.id || req.user?._id;

        const cart = await CartModel.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                error: { message: "Cart not found" },
            });
        }
        const existingItemIndex = cart.items.findIndex((item) => item.productId.toString() === productId);

        if (existingItemIndex === -1) {
            return res.status(404).json({
                success: false,
                error: { message: "Item not found in cart" },
            });
        }

        if (quantity <= 0) {
            // Agar quantity 0 ya negative hai, toh item ko cart se remove kar do
            cart.items.splice(existingItemIndex, 1);
        } else {
            const stockCheck = await checkProductStock(productId, quantity);
            if (!stockCheck.ok) {
                return res.status(stockCheck.status).json({
                    success: false,
                    error: { message: stockCheck.message },
                });
            }
            // Item ki quantity aur price update karo
            cart.items[existingItemIndex].quantity = quantity;
            cart.items[existingItemIndex].price = stockCheck.price;
        }

        cart.totalAmount = calculateTotalAmount(cart.items);
        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Item updated in cart successfully",
            data: { cart },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Failed to update cart item" },
        });
    }
}

export async function removeCartItemController(req, res) {
    try {
        const productId = req.params.productId || req.body?.productId;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                error: { message: "Invalid productId: must be a valid ObjectId" },
            });
        }

        // JWT payload se user id nikalo — id ya _id dono support karo
        const userId = req.user?.id || req.user?._id;

        const cart = await CartModel.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                error: { message: "Cart not found" },
            });
        }

        const existingItemIndex = cart.items.findIndex((item) => item.productId.toString() === productId);

        if (existingItemIndex === -1) {
            return res.status(404).json({
                success: false,
                error: { message: "Item not found in cart" },
            });
        }

        // Item ko cart se remove karo
        cart.items.splice(existingItemIndex, 1);
        cart.totalAmount = calculateTotalAmount(cart.items);

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Item removed from cart successfully",
            cart,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Failed to remove item from cart" },
        });
    }
}

export async function clearCartController(req, res) {
    try {
        const userId = req.user?.id || req.user?._id;

        const cart = await CartModel.findOne({ user: userId });

        if (!cart) {
            // Idempotent: cart pehle se nahi hai tab bhi 200 OK
            return res.status(200).json({
                success: true,
                message: "Cart cleared successfully",
                cart: {
                    items: [],
                    totalAmount: 0,
                },
            });
        }

        // Cart ke items aur total clear karo
        cart.items = [];
        cart.totalAmount = 0;
        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            data: { cart },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: error.message || "Failed to clear cart" },
        });
    }
}
