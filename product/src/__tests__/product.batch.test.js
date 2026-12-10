import { describe, it, expect } from "@jest/globals";
import "dotenv/config";
import request from "supertest";
import mongoose from "mongoose";
import { app } from "../app.js";
import { ProductModel } from "../models/product.model.js";

describe("POST /api/products/batch", () => {
    const sellerId = new mongoose.Types.ObjectId();

    it("returns matching products for valid deduplicated IDs", async () => {
        const p1 = await ProductModel.create({
            title: "Batch Item 1",
            description: "First",
            price: { amount: 500, currency: "INR" },
            seller: sellerId,
            image: [{ url: "https://ik.imagekit.io/test/1.png", thumbnail: "t", id: "1" }],
        });
        const p2 = await ProductModel.create({
            title: "Batch Item 2",
            description: "Second",
            price: { amount: 1200, currency: "INR" },
            seller: sellerId,
            image: [{ url: "https://ik.imagekit.io/test/2.png", thumbnail: "t", id: "2" }],
        });

        const res = await request(app)
            .post("/api/products/batch")
            .send({ ids: [p1._id.toString(), p2._id.toString(), p1._id.toString()] });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.products).toHaveLength(2);
    });

    it("returns 400 when ids is empty or contains invalid ObjectId", async () => {
        const emptyRes = await request(app).post("/api/products/batch").send({ ids: [] });
        expect(emptyRes.status).toBe(400);

        const invalidRes = await request(app).post("/api/products/batch").send({ ids: ["not-an-id"] });
        expect(invalidRes.status).toBe(400);
    });
});
