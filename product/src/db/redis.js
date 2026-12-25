import "dotenv/config";
import Redis from "ioredis";

export const PRODUCT_CACHE_TTL_SECONDS = 60;
const LIST_VERSION_KEY = "products:list:version";

// Test environment ke liye in-memory mock — original Redis touch nahi hoga
class MockRedis {
    constructor() {
        this.store = new Map();
        this.status = "ready";
    }

    async set(key, value, mode, duration) {
        const expiresAt = mode === "EX" ? Date.now() + duration * 1000 : null;
        this.store.set(key, { value: String(value), expiresAt });
        return "OK";
    }

    async get(key) {
        const item = this.store.get(key);
        if (!item) return null;
        if (item.expiresAt && Date.now() > item.expiresAt) {
            this.store.delete(key);
            return null;
        }
        return item.value;
    }

    async del(key) {
        return this.store.delete(key) ? 1 : 0;
    }

    async incr(key) {
        const current = Number((await this.get(key)) ?? 0);
        const next = current + 1;
        await this.set(key, String(next));
        return next;
    }

    on() {
        return this;
    }

    async quit() {
        this.store.clear();
        return "OK";
    }

    disconnect() {
        this.store.clear();
    }
}

export const redis =
    process.env.NODE_ENV === "test"
        ? new MockRedis()
        : new Redis({
              host: process.env.REDIS_HOST || "localhost",
              port: Number(process.env.REDIS_PORT || 6379),
              password: process.env.REDIS_PASSWORD || undefined,
              maxRetriesPerRequest: 1,
              enableOfflineQueue: false,
          });

if (process.env.NODE_ENV !== "test") {
    redis.on("connect", () => {
        console.log("Redis connected successfully (Product)");
    });

    redis.on("error", (err) => {
        console.error("Redis connection error (Product):", err.message);
    });
}

/**
 * Read and parse a JSON payload from Redis; returns null on miss or Redis error
 * so callers fall back to MongoDB gracefully.
 */
export async function getCachedJson(key) {
    try {
        const raw = await redis.get(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

/**
 * Store a JSON-serializable payload in Redis with an expiration TTL.
 */
export async function setCachedJson(key, value, ttlSeconds = PRODUCT_CACHE_TTL_SECONDS) {
    try {
        await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
    } catch {
        // Redis down ho to request fail mat karo
    }
}

/**
 * Build a versioned cache key for catalog list queries so O(1) version bumps
 * invalidate all cached pages without expensive Redis KEYS scans.
 */
export async function buildProductListCacheKey({ q, category, sort, minPrice, maxPrice, skip, limit }) {
    const version = (await getCachedJson(LIST_VERSION_KEY)) ?? 0;
    return `products:list:v${version}:q=${q ?? ""}:cat=${category ?? ""}:sort=${sort ?? ""}:min=${minPrice ?? ""}:max=${maxPrice ?? ""}:skip=${skip}:limit=${limit}`;
}

/**
 * Invalidate cached product detail (when id is provided) and bump catalog list version.
 */
export async function invalidateProductCache(productId) {
    try {
        if (productId) {
            await redis.del(`product:id:${productId}`);
        }
        await redis.incr(LIST_VERSION_KEY);
    } catch {
        // Redis down ho to write path block mat karo
    }
}
