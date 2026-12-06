import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import { connectToRabbitMQ } from "./src/broker/broker.js";
import { setListeners } from "./src/broker/listener.js";

connectDB();
connectToRabbitMQ().then(() => {
    setListeners();
});

app.listen(3001, () => {
    console.log("Product Server is running on port 3001");
});
