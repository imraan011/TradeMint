import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import { connectToRabbitMQ } from "./src/broker/broker.js";

connectDB();
connectToRabbitMQ()

app.listen(3004, () => {
    console.log("payment Server is running on port 3004");
});
