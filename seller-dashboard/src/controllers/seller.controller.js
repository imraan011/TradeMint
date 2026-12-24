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
                salesByDate: [],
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
        const productSalesMap = new Map();
        const salesByDateMap = new Map();

        for (const order of paidOrders) {
            const dateKey = new Date(order.createdAt || Date.now()).toISOString().slice(0, 10);
            const dayEntry = salesByDateMap.get(dateKey) || { date: dateKey, orders: 0, revenue: 0 };
            dayEntry.orders += 1;

            for (const item of order.items ?? []) {
                const pid = item.productId.toString();
                if (productIdSet.has(pid)) {
                    const qty = item.quantity ?? 0;
                    const itemRevenue = (item.price?.amount ?? 0) * qty;
                    totalRevenue += itemRevenue;
                    dayEntry.revenue += itemRevenue;

                    const stats = productSalesMap.get(pid) || { salesCount: 0, revenue: 0 };
                    stats.salesCount += qty;
                    stats.revenue += itemRevenue;
                    productSalesMap.set(pid, stats);
                }
            }

            salesByDateMap.set(dateKey, dayEntry);
        }

        const topProducts = sellerProducts
            .map((p) => {
                const stats = productSalesMap.get(p._id.toString()) || { salesCount: 0, revenue: 0 };
                return {
                    ...p.toObject(),
                    salesCount: stats.salesCount,
                    revenue: stats.revenue,
                };
            })
            .sort((a, b) => b.salesCount - a.salesCount || b.revenue - a.revenue)
            .slice(0, 5);

        const salesByDate = Array.from(salesByDateMap.values()).sort((a, b) => a.date.localeCompare(b.date));

        return res.json({
            totalSales: paidOrders.length,
            totalRevenue,
            topProducts,
            salesByDate,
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
