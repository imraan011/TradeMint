import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import dns from "dns";
import { connectToRabbitMQ } from "./src/broker/broker.js";
import { Broker_listener } from "./src/broker/listerner.js";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

connectDB();
connectToRabbitMQ().then(() => {
    Broker_listener();
});

app.listen(3007, () => {
    console.log("seller-dashboard Server is running on port 3007");
});
