import mongoose from "mongoose";
import { uploadImage } from "../services/imagekit.service.js";
import { ProductModel } from "../models/product.model.js";
import { publishToQueue } from "../broker/broker.js";
import {
    buildProductListCacheKey,
    getCachedJson,
    invalidateProductCache,
    setCachedJson,
} from "../db/redis.js";

const MAX_BATCH_IDS = 50;

//accept multipart/form-data with images : {title , description, price.amount, price.currency, images[] }
export async function createProductController(req, res) {
    try {
        const { title, description } = req.body;

        const rawAmount = req.body.price?.amount ?? req.body["price.amount"] ?? req.body.amount;
        const rawCurrency = req.body.price?.currency ?? req.body["price.currency"] ?? req.body.currency ?? "INR";

        const price = {
            amount: Number(rawAmount),
            currency: rawCurrency,
        };
        const sellerId = req.user.id || req.user._id;

        // Kam se kam ek image zaroori hai
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                error: { message: "At least one image is required" },
            });
        }

        // ImageKit pe upload (test mode me mock ho jayega)
        const uploadedImages = await Promise.all(req.files.map((file) => uploadImage({ buffer: file.buffer })));

        const stock = req.body.stock !== undefined ? Number(req.body.stock) : 10;
        const category = req.body.category ? String(req.body.category).trim() : "General";
        const sellerName = req.user.fullname || req.user.fullName || req.user.username || req.body.sellerName || "Seller";

        const product = await ProductModel.create({
            title,
            description,
            price,
            seller: sellerId,
            sellerName,
            category,
            stock,
            image: uploadedImages.map((img) => ({
                url: img.url,
                thumbnail: img.thumbnailUrl,
                id: img.id,
            })),
        });

        // naye product ke baad catalog cache invalidate karo
        await invalidateProductCache();

        await publishToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_CREATED", product);
        await publishToQueue("PRODUCT_NOTIFICATION.PRODUCT_CREATED", {
            email: req.user.email,
            productId: product._id,
            sellerId: sellerId,
            fullname: req.user.fullname || req.user.username || "Seller", 
        });

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: { product },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function getProductController(req, res) {
    try {
        const { q, category, sort, skip = 0, limit = 20 } = req.query;
        const minPrice = req.query.minprice ?? req.query.minPrice;
        const maxPrice = req.query.maxprice ?? req.query.maxPrice;

        const filter = {};

        // Title aur description pe full-text search
        if (q) {
            filter.$text = { $search: q };
        }
        if (category) {
            filter.category = String(category).trim();
        }

        // Price range filter
        if (minPrice) {
            filter["price.amount"] = {
                ...filter["price.amount"],
                $gte: Number(minPrice),
            };
        }
        if (maxPrice) {
            filter["price.amount"] = {
                ...filter["price.amount"],
                $lte: Number(maxPrice),
            };
        }

        const sortMap = {
            price_asc: { "price.amount": 1 },
            price_desc: { "price.amount": -1 },
            rating: { averageRating: -1 },
            newest: { createdAt: -1 },
        };
        // _id breaks ties, otherwise skip/limit can repeat products between pages
        const sortOption = { ...(sortMap[sort] || sortMap.newest), _id: -1 };

        const cappedLimit = Math.min(Number(limit), 20);
        const cacheKey = await buildProductListCacheKey({
            q,
            category,
            sort,
            minPrice,
            maxPrice,
            skip: Number(skip),
            limit: cappedLimit,
        });

        const cachedProducts = await getCachedJson(cacheKey);
        if (cachedProducts) {
            return res.status(200).json({
                success: true,
                message: "Products fetched successfully",
                data: { products: cachedProducts },
            });
        }

        const products = await ProductModel.find(filter)
            .sort(sortOption)
            .skip(Number(skip))
            .limit(cappedLimit) // Limit ko 20 se zyada nahi hone denge
            .lean();

        await setCachedJson(cacheKey, products);

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            data: { products },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function getProductByIdController(req, res) {
    const { id } = req.params;

    // Invalid ObjectId format check
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid product ID format" },
        });
    }

    try {
        const cacheKey = `product:id:${id}`;
        const cachedProduct = await getCachedJson(cacheKey);
        if (cachedProduct) {
            return res.status(200).json({
                success: true,
                message: "Product fetched successfully",
                productData: cachedProduct,
            });
        }

        const product = await ProductModel.findById(id).lean();
        if (!product) {
            return res.status(404).json({
                success: false,
                error: { message: "Product not found" },
            });
        }

        await setCachedJson(cacheKey, product);
        return res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            productData: product,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function updateProductController(req, res) {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid product ID " },
        });
    }
    try {
        const product = await ProductModel.findOne({
            _id: id,
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: { message: "Product not found " },
            });
        }

        const userRole = String(req.user.role || req.user.roles || "").toUpperCase();
        const isAdmin = userRole === "ADMIN";
        const userId = String(req.user.id || req.user._id);

        if (product.seller.toString() !== userId && !isAdmin) {
            return res.status(403).json({
                success: false,
                error: { message: "Forbidden! You can only update your own products" },
            });
        }

        const { title, description, stock, category } = req.body;
        const rawAmount = req.body.price?.amount ?? req.body["price.amount"] ?? req.body.amount;
        const rawCurrency = req.body.price?.currency ?? req.body["price.currency"] ?? req.body.currency;

        if (stock !== undefined) {
            const parsedStock = Number(stock);
            if (!Number.isInteger(parsedStock) || parsedStock < 0) {
                return res.status(400).json({
                    success: false,
                    error: { message: "Stock must be a non-negative integer" },
                });
            }
            product.stock = parsedStock;
        }

        if (req.files && req.files.length > 0) {
            const uploadedImages = await Promise.all(req.files.map((file) => uploadImage({ buffer: file.buffer })));
            product.image = uploadedImages.map((img) => ({
                url: img.url,
                thumbnail: img.thumbnailUrl,
                id: img.id,
            }));
        } else if (Array.isArray(req.body.image ?? req.body.images)) {
            product.image = req.body.image ?? req.body.images;
        }

        const price = {};
        if (rawAmount !== undefined) {
            price.amount = Number(rawAmount);
        }
        if (rawCurrency !== undefined) {
            price.currency = rawCurrency;
        }

        // Update product fields
        if (title !== undefined) product.title = title;
        if (description !== undefined) product.description = description;
        if (category !== undefined) product.category = String(category).trim();
        if (price.amount !== undefined) product.price.amount = price.amount;
        if (price.currency !== undefined) product.price.currency = price.currency;

        await product.save();
        await invalidateProductCache(id);
        await publishToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_UPDATED", product);

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function deleteProductController(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            error: { message: "Invalid product ID" },
        });
    }

    try {
        const product = await ProductModel.findById(id).lean();
        if (!product) {
            return res.status(404).json({
                success: false,
                error: { message: "Product not found" },
            });
        }

        const userRole = String(req.user.role || req.user.roles || "").toUpperCase();
        const isAdmin = userRole === "ADMIN";
        const userId = String(req.user.id || req.user._id);

        if (product.seller.toString() !== userId && !isAdmin) {
            return res.status(403).json({
                success: false,
                error: { message: "Forbidden! You can only delete your own products" },
            });
        }

        await ProductModel.deleteOne({ _id: id });
        await invalidateProductCache(id);
        await publishToQueue("PRODUCT_SELLER_DASHBOARD.PRODUCT_DELETED", { _id: id });

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function getProductsBySellerController(req, res) {
    const seller = req.user;

    const { skip = 0, limit = 20 } = req.query;

    try {
        const products = await ProductModel.find({ seller: seller.id })
            .skip(Number(skip))
            .limit(Math.min(Number(limit), 20))
            .lean();

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            products,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function getProductsBatchController(req, res) {
    const { ids } = req.body ?? {};
    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
            success: false,
            error: { message: "ids must be a non-empty array" },
        });
    }

    const uniqueIds = [...new Set(ids.map(String))];
    if (uniqueIds.length > MAX_BATCH_IDS) {
        return res.status(400).json({
            success: false,
            error: { message: `Cannot fetch more than ${MAX_BATCH_IDS} products per batch` },
        });
    }

    const hasInvalidId = uniqueIds.some((id) => !mongoose.Types.ObjectId.isValid(id));
    if (hasInvalidId) {
        return res.status(400).json({
            success: false,
            error: { message: "One or more product IDs are invalid" },
        });
    }

    try {
        const products = await ProductModel.find({ _id: { $in: uniqueIds } }).lean();
        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            data: { products },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: { message: `Internal server error: ${error.message}` },
        });
    }
}

export async function addProductReviewController(req, res) {
    const { id } = req.params;
    const rating = Number(req.body?.rating);
    const comment = req.body?.comment ? String(req.body.comment).trim() : "";

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, error: { message: "Invalid product ID" } });
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, error: { message: "Rating must be between 1 and 5" } });
    }

    try {
        const product = await ProductModel.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, error: { message: "Product not found" } });
        }

        const userId = String(req.user.id || req.user._id);
        const userName = req.user.fullname || req.user.fullName || req.user.username || "Buyer";

        const existingIndex = product.reviews.findIndex((r) => r.user.toString() === userId);
        if (existingIndex >= 0) {
            product.reviews[existingIndex].rating = rating;
            product.reviews[existingIndex].comment = comment;
            product.reviews[existingIndex].userName = userName;
        } else {
            product.reviews.push({ user: userId, userName, rating, comment });
        }

        product.reviewCount = product.reviews.length;
        const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
        product.averageRating = Number((totalRating / product.reviewCount).toFixed(1));

        await product.save();
        await invalidateProductCache(id);

        return res.status(200).json({
            success: true,
            message: "Review saved successfully",
            data: {
                averageRating: product.averageRating,
                reviewCount: product.reviewCount,
                reviews: product.reviews,
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: { message: `Internal server error: ${error.message}` } });
    }
}

export async function toggleWishlistController(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, error: { message: "Invalid product ID" } });
    }

    try {
        const product = await ProductModel.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, error: { message: "Product not found" } });
        }

        const userId = String(req.user.id || req.user._id);
        const idx = product.wishlistedBy.findIndex((u) => u.toString() === userId);
        const wishlisted = idx === -1;

        if (wishlisted) {
            product.wishlistedBy.push(userId);
        } else {
            product.wishlistedBy.splice(idx, 1);
        }

        await product.save();
        return res.status(200).json({
            success: true,
            message: wishlisted ? "Added to wishlist" : "Removed from wishlist",
            data: { wishlisted },
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: { message: `Internal server error: ${error.message}` } });
    }
}

export async function getWishlistController(req, res) {
    try {
        const userId = String(req.user.id || req.user._id);
        const products = await ProductModel.find({ wishlistedBy: userId }).lean();
        return res.status(200).json({
            success: true,
            data: { products },
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: { message: `Internal server error: ${error.message}` } });
    }
}
