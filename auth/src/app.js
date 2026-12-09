import cookieParser from "cookie-parser";
import express from "express";
import { createRateLimiter } from "./middlewares/rateLimit.middleware.js";
import authRouter from "./routes/auth.routes.js";

export const app = express();

// Proxy ke peeche real client IP read karne ke liye
app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", createRateLimiter({ max: 100 }));

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "auth", status: "ok" },
    });
});

// sab auth routes /auth prefix ke saath mount karo
app.use("/api/auth", authRouter);
