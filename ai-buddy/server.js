import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/db/db.js";
import { initSocketServer } from "./src/socket/socket.server.js";
import http from "http";

// MongoDB Atlas DNS fallback

connectDB();

const httpServer = http.createServer(app);

initSocketServer(httpServer);

httpServer.listen(process.env.PORT, async () => {
    console.log("ai-buddy Server running on port  3005");
});
