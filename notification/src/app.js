import express from "express";
import { connectToRabbitMQ } from "./broker/broker.js";
import { Broker_listener } from "./broker/listerner.js";

export const app = express();

connectToRabbitMQ().then(() => {
    Broker_listener();
});

app.use(express.json());

// service health check ke liye endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        data: { service: "notification", status: "ok" },
    });
});
