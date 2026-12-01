import express from "express";
import cookieParser from "cookie-parser";


export const app = express();

app.use(express.json());
app.use(cookieParser());

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "ai-buddy", status: "ok" },
    });
});

