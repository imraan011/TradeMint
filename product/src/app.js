import cookieParser from "cookie-parser";
import express from "express";
import productsRouter from "./routes/products.routes.js";

export const app = express();

app.use(express.json());
app.use(cookieParser());

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "product", status: "ok" },
    });
});

app.use("/api/products", productsRouter);
