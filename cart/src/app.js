import cookieParser from "cookie-parser";
import express from "express";
import cartRouter from "./routes/cart.route.js";

export const app = express();

app.use(express.json());
app.use(cookieParser());

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "cart", status: "ok" },
    });
});

app.use("/api/cart", cartRouter);
