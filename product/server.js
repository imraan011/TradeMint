import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import { connectToRabbitMQ } from "./src/broker/broker.js";

connectDB();
connectToRabbitMQ()

app.listen(3001, () => {
    console.log("Product Server is running on port 3001");
});
