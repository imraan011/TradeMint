import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import { connectToRabbitMQ } from "./src/broker/broker.js";
import { Broker_listener } from "./src/broker/listerner.js";

connectDB();
connectToRabbitMQ().then(() => {
    Broker_listener();
});

app.listen(3007, () => {
    console.log("seller-dashboard Server is running on port 3007");
});
