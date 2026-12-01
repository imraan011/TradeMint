import cookieParser from 'cookie-parser'
import express from 'express'
import sellerRoutes from './routes/seller.route.js'

export const app = express()

app.use(express.json())
app.use(cookieParser())

// service health check ke liye endpoint
app.get(["/", "/health"], (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "seller-dashboard", status: "ok" },
    })
})

app.use("/api/seller/dashboard", sellerRoutes)