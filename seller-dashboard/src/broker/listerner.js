// import { sendEmail } from "../email.js";
import { ProductModel } from "../models/product.model.js";
import { OrderModel } from "../models/order.model.js";
import { userModel } from "../models/user.model.js";
import { subscribeToQueue } from "./broker.js";
import { PaymentModel } from "../models/payment.model.js";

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

    subscribeToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED", async (product) => {
        await ProductModel.create(product);
    });

    subscribeToQueue("ORDER_SELLER_DASHBOARD.ORDER_CREATED", async (order) => {
        await OrderModel.create(order);
    });

    subscribeToQueue("PAYMENT_SELLER_DASHBOARD.PAYMENT_INITIATED", async (payment) => {
        await PaymentModel.create(payment);
    });

    subscribeToQueue("PAYMENT_SELLER_DASHBOARD.PAYMENT_COMPLETED", async (payment) => {
        await PaymentModel.findOneAndUpdate({ _id: payment._id }, payment);
    });
}
