import { ProductModel } from "../models/product.model.js";
import { subscribeToQueue } from "./broker.js";
import { invalidateProductCache } from "../db/redis.js";

/**
 * Decrement product stock when payment is verified.
 * Uses an atomic `$gte` guard so stock never goes negative on concurrent purchases.
 */
export function setListeners() {
    subscribeToQueue("PAYMENT_PRODUCT.PAYMENT_COMPLETED", async (data) => {
        const items = data?.items ?? [];
        for (const item of items) {
            const productId = item.productId?._id ?? item.productId;
            const qty = Number(item.quantity ?? 0);
            if (!productId || qty <= 0) continue;

            const updated = await ProductModel.findOneAndUpdate(
                { _id: productId, stock: { $gte: qty } },
                { $inc: { stock: -qty } },
            );

            // Stock change hone par stale product cache clear karo
            if (updated) {
                await invalidateProductCache(productId);
            }
        }
    });
}
