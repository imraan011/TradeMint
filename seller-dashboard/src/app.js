import cookieParser from 'cookie-parser'
import express from 'express'
import { createRateLimiter } from './middlewares/rateLimit.middleware.js'
import sellerRoutes from './routes/seller.route.js'

export const app = express()

// Proxy ke peeche real client IP read karne ke liye
app.set("trust proxy", 1)
app.use(express.json())
app.use(cookieParser())
app.use("/api/seller/dashboard", createRateLimiter({ max: 100 }))

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "seller-dashboard", status: "ok" },
    })
})

app.use("/api/seller/dashboard", sellerRoutes)