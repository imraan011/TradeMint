import { Router } from "express";
import {
    addAddressValidations,
    loginUserValidations,
    registerUserValidations,
} from "../middlewares/validator.middleware.js";
import {
    addUserAddress,
    deleteUserAddress,
    getMe,
    getUserAddresses,
    loginUser,
    logoutUser,
    refreshAccessToken,
    registerUser,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();
const authStrictLimiter = createRateLimiter({
    max: 15,
    message: "Too many authentication attempts, please try again later.",
});

// auth routes
router.post("/register", authStrictLimiter, registerUserValidations, registerUser);
router.post("/login", authStrictLimiter, loginUserValidations, loginUser);
router.post("/refresh", authStrictLimiter, refreshAccessToken);
router.post("/logout", logoutUser);
router.get("/me", authMiddleware, getMe);

// address routes
router.get("/users/me/addresses", authMiddleware, getUserAddresses);
router.post("/users/me/addresses",authMiddleware,addAddressValidations,addUserAddress,);
router.delete( "/users/me/addresses/:addressId", authMiddleware, deleteUserAddress,);

export default router;
