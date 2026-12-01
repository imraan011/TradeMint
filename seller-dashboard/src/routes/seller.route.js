import express from "express";
import { getMetrics, getOrders, getProducts } from "../controllers/seller.controller.js";
import { createAuthMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/metrics", createAuthMiddleware(["seller", "SELLER"]), getMetrics);
router.get("/orders", createAuthMiddleware(["seller", "SELLER"]), getOrders);
router.get("/products", createAuthMiddleware(["seller", "SELLER"]), getProducts);

export default router;
