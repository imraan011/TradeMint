import { OrderModel } from "../models/order.model.js";
import { PaymentModel } from "../models/payment.model.js";
import { ProductModel } from "../models/product.model.js";

/**
 * Scope seller metrics strictly to completed-payment orders containing the seller's products.
 * Prevents cross-tenant data leakage and excludes unpaid/pending orders from revenue.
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

        const orderIds = orders.map((o) => o._id);
        const completedPayments = await PaymentModel.find({
            order: { $in: orderIds },
            status: "completed",
        }).select("order");
        const paidOrderIds = new Set(completedPayments.map((p) => p.order.toString()));

        const paidOrders = orders.filter((o) => paidOrderIds.has(o._id.toString()));

        let totalRevenue = 0;
        for (const order of paidOrders) {
            for (const item of order.items ?? []) {
                if (productIdSet.has(item.productId.toString())) {
                    totalRevenue += (item.price?.amount ?? 0) * (item.quantity ?? 0);
                }
            }
        }

        const topProducts = sellerProducts.slice(0, 5);

        return res.json({
            totalSales: paidOrders.length,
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

        // Mixed orders mein sirf is seller ke items bhejo, whole-order totals hide karo
        const ids = new Set(productIds.map(String));
        return res.json(
            orders.map((order) => {
                const { totalAmount, tax, shippingCharges, deliveryOtp, ...rest } = order.toObject();
                void totalAmount;
                void tax;
                void shippingCharges;
                void deliveryOtp;
                return { ...rest, items: rest.items.filter((i) => ids.has(String(i.productId))) };
            }),
        );
    } catch (error) {
        console.error("Error fetching seller orders:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

export async function getProducts(req, res) {
    try {
        const sellerId = req.user.id || req.user._id;
        const products = await ProductModel.find({ seller: sellerId });

        const lowStockProducts = products.filter((product) => product.stock <= 5);
        return res.json({ products, lowStockProducts });
    } catch (error) {
        console.error("Error fetching seller products:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}
