import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import "dotenv/config";
import { connectToRabbitMQ } from "./src/broker/broker.js";


connectDB();
connectToRabbitMQ();

app.listen(3003, () => {
    console.log("Orders Server is running on port 3003");
});
