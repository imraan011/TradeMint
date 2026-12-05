import { OrderModel } from "../models/order.model.js";
import { ProductModel } from "../models/product.model.js";

/**
 * Scope seller metrics strictly to orders containing the authenticated seller's products.
 * Prevents cross-tenant data leakage when `req.user.id` is used instead of undefined `_id`.
 */
export async function getMetrics(req, res) {
    try {
        const sellerId = req.user.id || req.user._id;
        const sellerProducts = await ProductModel.find({ seller: sellerId });

        if (sellerProducts.length === 0) {
            return res.json({
                totalSales: 0,
                totalRevenue: 0,
                topProducts: [],
            });
        }

        const productIdSet = new Set(sellerProducts.map((p) => p._id.toString()));
        const productIds = sellerProducts.map((p) => p._id);

        const orders = await OrderModel.find({
            "items.productId": { $in: productIds },
            status: { $nin: ["canceled", "CANCELED"] },
        });

        let totalRevenue = 0;
        for (const order of orders) {
            for (const item of order.items ?? []) {
                if (productIdSet.has(item.productId.toString())) {
                    totalRevenue += (item.price?.amount ?? 0) * (item.quantity ?? 0);
                }
            }
        }

        const topProducts = sellerProducts.slice(0, 5);

        return res.json({
            totalSales: orders.length,
            totalRevenue,
            topProducts,
        });
    } catch (error) {
        console.error("Error fetching seller metrics:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

export async function getOrders(req, res) {
    try {
        const sellerId = req.user.id || req.user._id;
        const sellerProducts = await ProductModel.find({ seller: sellerId }).select("_id");

        if (sellerProducts.length === 0) {
            return res.json([]);
        }

        const productIds = sellerProducts.map((p) => p._id);
        const orders = await OrderModel.find({
            "items.productId": { $in: productIds },
        }).sort({ createdAt: -1 });

        return res.json(orders);
    } catch (error) {
        console.error("Error fetching seller orders:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

export async function getProducts(req, res) {
    try {
        const sellerId = req.user.id || req.user._id;
        const products = await ProductModel.find({ seller: sellerId });

        const lowStockProducts = products.filter((product) => product.stock < 10);
        return res.json({ products, lowStockProducts });
    } catch (error) {
        console.error("Error fetching seller products:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}
