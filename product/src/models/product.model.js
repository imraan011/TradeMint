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
    sellerName: {
        type: String,
        default: "Seller",
    },
    category: {
        type: String,
        default: "General",
        trim: true,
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
    reviews: [
        {
            user: { type: mongoose.Schema.Types.ObjectId, required: true },
            userName: { type: String, default: "Buyer" },
            rating: { type: Number, required: true, min: 1, max: 5 },
            comment: { type: String, trim: true },
            createdAt: { type: Date, default: Date.now },
        },
    ],
    averageRating: {
        type: Number,
        default: 0,
    },
    reviewCount: {
        type: Number,
        default: 0,
    },
    wishlistedBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
        },
    ],
}, { timestamps: true });

productSchema.index({
    title: "text",
    description: "text",
});
// Price range aur seller queries ko fast karne ke liye indexes
productSchema.index({ "price.amount": 1 });
productSchema.index({ seller: 1 });

export const ProductModel = mongoose.model("Product", productSchema);
