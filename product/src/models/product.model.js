import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    price: {
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            enum: ["USD", "INR"],
            default: "INR",
        },
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    image: [
        {
            url: String,
            thumbnail: String,
            id: String,
        },
    ],
    stock: {
        type: Number,
        default: 0,
    },
});

productSchema.index({
    title: "text",
    description: "text",
});
// Price range aur seller queries ko fast karne ke liye indexes
productSchema.index({ "price.amount": 1 });
productSchema.index({ seller: 1 });

export const ProductModel = mongoose.model("Product", productSchema);
