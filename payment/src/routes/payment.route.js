import express from "express";
import { createAuthMiddleware } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import {
    createPaymentController,
    verifyPaymentController,
    getPaymentByIdController,
    getPaymentByOrderIdController,
} from "../controllers/payment.controller.js";

export const router = express.Router();
const paymentWriteLimiter = createRateLimiter({
    max: 20,
    message: "Too many payment attempts, please try again later.",
});

// 1. Create/Init Razorpay Payment
router.post("/create/:orderId", paymentWriteLimiter, createAuthMiddleware(["USER", "User"]), createPaymentController);

// 2. Verify Payment
router.post("/verify", paymentWriteLimiter, createAuthMiddleware(["USER", "User"]), verifyPaymentController);

// 3. Get Payment By Order ID (must be before /:id)
router.get("/order/:orderId", createAuthMiddleware(["USER", "ADMIN", "User", "Admin"]), getPaymentByOrderIdController);

// 4. Get Payment By ID (RBAC: Buyer or Admin)
router.get("/:id", createAuthMiddleware(["USER", "ADMIN", "User", "Admin"]), getPaymentByIdController);

export default router;
