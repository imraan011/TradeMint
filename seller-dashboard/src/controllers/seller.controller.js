import { OrderModel } from "../models/order.model.js";
import { ProductModel } from "../models/product.model.js";
import { PaymentModel } from "../models/payment.model.js";

export async function getMetrics(req, res) {
    try {
        const seller = req.user;

        // Fetch metrics for the seller GET /seller/dashboard/metrics → Sales, revenue, top products.
        const totalSales = await OrderModel.countDocuments({ seller: seller._id });
        const totalRevenue = await PaymentModel.aggregate([
            { $match: { seller: seller._id } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        const topProducts = await ProductModel.find({ seller: seller._id }).sort({ salesCount: -1 }).limit(5);

        res.json({
            totalSales,
            totalRevenue: totalRevenue[0] ? totalRevenue[0].total : 0,
            topProducts,
        });
    } catch (error) {
        console.error("Error fetching seller metrics:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export async function getOrders(req, res) {
    try {
        const seller = req.user;

        const orders = await OrderModel.find({ seller: seller._id })
            .populate("buyer", "name email")
            .populate("products.product", "name price");
        res.json(orders);
    } catch (error) {
        console.error("Error fetching seller orders:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export async function getProducts(req, res) {
    try {
        //Seller’s product inventory & low stock alerts.
        const seller = req.user;
        const products = await ProductModel.find({ seller: seller._id });

        const lowStockProducts = products.filter(product => product.stock < 10);
        res.json({ products, lowStockProducts });
    } catch (error) {
        console.error("Error fetching seller products:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}   