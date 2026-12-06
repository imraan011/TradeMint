import { ProductModel } from "../models/product.model.js";
import { OrderModel } from "../models/order.model.js";
import { userModel } from "../models/user.model.js";
import { subscribeToQueue } from "./broker.js";
import { PaymentModel } from "../models/payment.model.js";

export function Broker_listener() {
    subscribeToQueue("AUTH_SELLER_DASHBOARD.USER_CREATED", async (user) => {
        await userModel.findOneAndUpdate({ _id: user._id }, user, { upsert: true });
    });

    subscribeToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED", async (product) => {
        await ProductModel.findOneAndUpdate({ _id: product._id }, product, { upsert: true });
    });

    subscribeToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_UPDATED", async (product) => {
        await ProductModel.findOneAndUpdate({ _id: product._id }, product, { upsert: true });
    });

    subscribeToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_DELETED", async (data) => {
        if (data?._id) {
            await ProductModel.deleteOne({ _id: data._id });
        }
    });

    subscribeToQueue("ORDER_SELLER_DASHBOARD.ORDER_CREATED", async (order) => {
        await OrderModel.findOneAndUpdate({ _id: order._id }, order, { upsert: true });
    });

    subscribeToQueue("ORDER_SELLER_DASHBOARD.ORDER_STATUS_UPDATED", async (data) => {
        if (data?.orderId && data?.status) {
            await OrderModel.findByIdAndUpdate(data.orderId, { status: data.status });
        }
    });

    subscribeToQueue("PAYMENT_SELLER_DASHBOARD.PAYMENT_INITIATED", async (payment) => {
        await PaymentModel.findOneAndUpdate({ _id: payment._id }, payment, { upsert: true });
    });

    subscribeToQueue("PAYMENT_SELLER_DASHBOARD.PAYMENT_COMPLETED", async (payment) => {
        await PaymentModel.findOneAndUpdate({ _id: payment._id }, payment, { upsert: true });
    });

    subscribeToQueue("PAYMENT_SELLER_DASHBOARD.STOCK_DECREMENTED", async (data) => {
        const items = data?.items ?? [];
        for (const item of items) {
            const productId = item.productId?._id ?? item.productId;
            const qty = Number(item.quantity ?? 0);
            if (!productId || qty <= 0) continue;

            await ProductModel.findOneAndUpdate(
                { _id: productId, stock: { $gte: qty } },
                { $inc: { stock: -qty } },
            );
        }
    });
}
