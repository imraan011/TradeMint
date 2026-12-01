import cookieParser from 'cookie-parser'
import express from 'express'
import sellerRoutes from './routes/seller.route.js'

export const app = express()

app.use(express.json())
app.use(cookieParser())

app.use("/api/seller/dashboard", sellerRoutes)