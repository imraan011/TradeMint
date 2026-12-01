import express from "express";
import cookieParser from "cookie-parser";
import orderRouter from "./routes/order.route.js";

export const app = express();

app.use(express.json());
app.use(cookieParser());

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "order", status: "ok" },
    });
});

app.use("/api/orders", orderRouter);
