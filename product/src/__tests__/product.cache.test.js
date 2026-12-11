import { describe, it, expect, beforeEach } from "@jest/globals";
import "dotenv/config";
import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { app } from "../app.js";
import { ProductModel } from "../models/product.model.js";
import { redis } from "../db/redis.js";

describe("Product Redis Caching & Invalidation", () => {
    const sellerId = new mongoose.Types.ObjectId();
    const sellerToken = jwt.sign(
        { id: sellerId.toString(), role: "SELLER", email: "seller@test.com" },
        process.env.JWT_SECRET || "test_secret",
    );

    beforeEach(async () => {
        await redis.quit();
    });

    it("caches GET /api/products/:id and invalidates on PATCH", async () => {
        const created = await ProductModel.create({
            title: "Cached Headphones",
            description: "Original description",
            price: { amount: 5000, currency: "INR" },
            seller: sellerId,
            image: [{ url: "https://ik.imagekit.io/test/h.png", thumbnail: "t", id: "1" }],
        });

        // First read populates cache
        const firstRes = await request(app).get(`/api/products/${created._id}`);
        expect(firstRes.status).toBe(200);
        expect(firstRes.body.productData.title).toBe("Cached Headphones");

        // Direct DB mutation without invalidation should still return cached title
        await ProductModel.updateOne({ _id: created._id }, { title: "DB Only Title" });
        const cachedRes = await request(app).get(`/api/products/${created._id}`);
        expect(cachedRes.status).toBe(200);
        expect(cachedRes.body.productData.title).toBe("Cached Headphones");

        // PATCH invalidates cache and returns updated title
        const patchRes = await request(app)
            .patch(`/api/products/${created._id}`)
            .set("Authorization", `Bearer ${sellerToken}`)
            .send({ title: "Updated Title" });
        expect(patchRes.status).toBe(200);

        const afterPatchRes = await request(app).get(`/api/products/${created._id}`);
        expect(afterPatchRes.status).toBe(200);
        expect(afterPatchRes.body.productData.title).toBe("Updated Title");
    });

    it("caches GET /api/products list and invalidates on POST", async () => {
        await ProductModel.create({
            title: "Initial Product",
            description: "Desc",
            price: { amount: 1000, currency: "INR" },
            seller: sellerId,
            image: [{ url: "https://ik.imagekit.io/test/p.png", thumbnail: "t", id: "2" }],
        });

        const firstList = await request(app).get("/api/products");
        expect(firstList.status).toBe(200);
        expect(firstList.body.data.products).toHaveLength(1);

        // Create new product via API -> bumps catalog version
        const createRes = await request(app)
            .post("/api/products")
            .set("Authorization", `Bearer ${sellerToken}`)
            .field("title", "Second Product")
            .field("description", "New desc")
            .field("price.amount", "2000")
            .attach("images", Buffer.from("fake-image"), "test.png");
        expect(createRes.status).toBe(201);

        const secondList = await request(app).get("/api/products");
        expect(secondList.status).toBe(200);
        expect(secondList.body.data.products).toHaveLength(2);
    });

    it("deletes a cached product and invalidates its cache on DELETE", async () => {
        const created = await ProductModel.create({
            title: "Delete Cached Product",
            description: "To be deleted",
            price: { amount: 1500, currency: "INR" },
            seller: sellerId,
            image: [{ url: "https://ik.imagekit.io/test/d.png", thumbnail: "t", id: "3" }],
        });

        // Populate cache first
        const getRes = await request(app).get(`/api/products/${created._id}`);
        expect(getRes.status).toBe(200);

        // DELETE must actually delete, not return cached product
        const delRes = await request(app)
            .delete(`/api/products/${created._id}`)
            .set("Authorization", `Bearer ${sellerToken}`);
        expect(delRes.status).toBe(200);
        expect(delRes.body.message).toBe("Product deleted successfully");

        // Subsequent GET must return 404
        const afterDelRes = await request(app).get(`/api/products/${created._id}`);
        expect(afterDelRes.status).toBe(404);
    });
});
