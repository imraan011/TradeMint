import express from "express";
import { createAuthMiddleware } from "../middlewares/auth.middleware.js";
import {
    createOrderController,
    deleteOrderController,
    getOrderByIdController,
    getSellerOrdersController,
    getUserOrdersController,
    updateOrderAddressController,
    updateOrderStatusController,
} from "../controllers/order.controller.js";
import { createOrderValidations, updateOrderAddressValidations } from "../middlewares/validation.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();
const orderWriteLimiter = createRateLimiter({
    max: 20,
    message: "Too many order requests, please try again later.",
});

router.post("/", orderWriteLimiter, createAuthMiddleware(["User", "USER"]), createOrderValidations, createOrderController);

router.get("/me", createAuthMiddleware(["User", "USER"]), getUserOrdersController);

router.get("/seller", createAuthMiddleware(["Seller", "SELLER", "Admin", "ADMIN"]), getSellerOrdersController);

router.get("/:orderId", createAuthMiddleware(["User", "USER"]), getOrderByIdController);

router.post("/:orderId/cancel", orderWriteLimiter, createAuthMiddleware(["User", "USER"]), deleteOrderController);

router.patch(
    "/:orderId/address",
    orderWriteLimiter,
    createAuthMiddleware(["User", "USER"]),
    updateOrderAddressValidations,
    updateOrderAddressController,
);

router.patch(
    "/:orderId/status",
    orderWriteLimiter,
    createAuthMiddleware(["User", "USER", "Seller", "SELLER", "Admin", "ADMIN"]),
    updateOrderStatusController,
);

export default router;
