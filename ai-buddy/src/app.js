import express from "express";

export const app = express();

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "ai-buddy", status: "ok" },
    });
});
