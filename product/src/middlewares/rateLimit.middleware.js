import rateLimit from "express-rate-limit";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export function createRateLimiter({
    windowMs = FIFTEEN_MINUTES_MS,
    max = 100,
    message = "Too many requests, please try again later.",
} = {}) {
    return rateLimit({
        windowMs,
        max,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        // Test suite aur health endpoints par rate limit skip karo
        skip: (req) =>
            process.env.NODE_ENV === "test" ||
            req.path === "/" ||
            req.path === "/health",
        handler: (req, res) => {
            res.status(429).json({
                success: false,
                error: {
                    message,
                    code: "RATE_LIMIT_EXCEEDED",
                },
            });
        },
    });
}
