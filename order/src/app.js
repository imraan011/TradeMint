import express from "express";
import cookieParser from "cookie-parser";
import { createRateLimiter } from "./middlewares/rateLimit.middleware.js";
import orderRouter from "./routes/order.route.js";

export const app = express();

// Proxy ke peeche real client IP read karne ke liye
app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());
app.use("/api/orders", createRateLimiter({ max: 100 }));

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "order", status: "ok" },
    });
});

app.use("/api/orders", orderRouter);
