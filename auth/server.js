import "dotenv/config";
import { app } from "./src/app.js";
import { connectToDatabase } from "./src/db/db.js";
import { connectToRabbitMQ } from "./src/broker/broker.js";

connectToDatabase();
connectToRabbitMQ()

app.listen(3000, () => {
    console.log("Auth Server is running on port 3000");
});
