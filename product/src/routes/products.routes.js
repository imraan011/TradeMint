import { Router } from "express";
import multer from "multer";
import { createAuthMiddleware } from "../middlewares/auth.middleware.js";
import {
    createProductController,
    deleteProductController,
    getProductByIdController,
    getProductController,
    getProductsBatchController,
    getProductsBySellerController,
    updateProductController,
    addProductReviewController,
    toggleWishlistController,
    getWishlistController,
} from "../controllers/product.controller.js";
import { createProductValidator, updateProductValidator } from "../middlewares/product.validator.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();
const productWriteLimiter = createRateLimiter({
    max: 20,
    message: "Too many product write requests, please slow down.",
});

// POST /api/products route
router.post(
    "/",
    productWriteLimiter,
    createAuthMiddleware(["Seller", "Admin", "SELLER", "ADMIN"]),
    upload.array("images", 5),
    createProductValidator,
    createProductController,
);

// GET /api/products route
router.get("/", getProductController);

// POST /api/products/batch route (N+1 calls avoid karne ke liye)
router.post("/batch", getProductsBatchController);

// GET /api/products/seller/:sellerId route
router.get("/seller", createAuthMiddleware(["Seller", "Admin", "SELLER", "ADMIN"]), getProductsBySellerController);

// GET /api/products/wishlist (must be before /:id)
router.get("/wishlist", createAuthMiddleware(["User", "USER", "Seller", "SELLER", "Admin", "ADMIN"]), getWishlistController);

//GET /api/products/:id route
router.get("/:id", getProductByIdController);

// POST /api/products/:id/reviews & /:id/wishlist
router.post("/:id/reviews", productWriteLimiter, createAuthMiddleware(["User", "USER"]), addProductReviewController);
router.post("/:id/wishlist", productWriteLimiter, createAuthMiddleware(["User", "USER"]), toggleWishlistController);

//PATCH /api/products/:id route // protected route
router.patch(
    "/:id",
    productWriteLimiter,
    createAuthMiddleware(["Seller", "Admin", "SELLER", "ADMIN"]),
    upload.array("images", 5),
    updateProductValidator,
    updateProductController,
);

//DELETE /api/products/:id route // protected route
router.delete("/:id", productWriteLimiter, createAuthMiddleware(["Seller", "Admin", "SELLER", "ADMIN"]), deleteProductController);

export default router;
