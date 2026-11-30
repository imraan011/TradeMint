// import { sendEmail } from "../email.js";
import { userModel } from "../models/user.model.js";
import { subscribeToQueue } from "./broker.js";

// recipient ka naam safely extract karne ke liye (object ya string dono handle karta hai)
function getRecipientName(fullname) {
    if (typeof fullname === "object" && fullname !== null) {
        return `${fullname.firstname || ""} ${fullname.lastname || ""}`.trim() || "Customer";
    }
    if (typeof fullname === "string" && fullname.trim()) {
        return fullname.trim();
    }
    return "Customer";
}

export function Broker_listener() {
    subscribeToQueue("AUTH_SELLER_DASHBOARD.USER_CREATED", async (user) => {
        await userModel.create(user);
    });
}
