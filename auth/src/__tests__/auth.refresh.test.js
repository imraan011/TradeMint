/**
 * Test suite for POST /api/auth/refresh
 *
 * Verifies:
 * 1. Valid refreshToken cookie issues a new accessToken and user payload.
 * 2. Returned accessToken works on protected routes (/api/auth/me).
 * 3. Missing, invalid, or blacklisted (logged-out) refreshToken returns 401.
 */

import { describe, it, expect, afterAll } from "@jest/globals";
import "dotenv/config";
import request from "supertest";
import { app } from "../app.js";
import { redis } from "../db/redis.js";

describe("POST /api/auth/refresh", () => {
    const issuedTokens = [];

    afterAll(async () => {
        if (issuedTokens.length > 0) {
            await redis.del(...issuedTokens.map((t) => `blacklist:${t}`));
        }
    });

    const sampleUser = {
        username: "refresh_tester",
        email: "refresh_tester@example.com",
        password: "Password@123",
        fullname: { firstname: "Refresh", lastname: "Tester" },
    };

    function extractRefreshCookie(res) {
        const cookies = res.headers["set-cookie"] ?? [];
        const raw = cookies.find((c) => c.startsWith("refreshToken="));
        return raw ? raw.split(";")[0] : null;
    }

    it("should issue a new accessToken from a valid refreshToken cookie", async () => {
        const regRes = await request(app).post("/api/auth/register").send(sampleUser);
        expect(regRes.status).toBe(201);

        const refreshCookie = extractRefreshCookie(regRes);
        expect(refreshCookie).toBeTruthy();

        const refreshRes = await request(app)
            .post("/api/auth/refresh")
            .set("Cookie", [refreshCookie]);

        expect(refreshRes.status).toBe(200);
        expect(refreshRes.body.success).toBe(true);
        expect(refreshRes.body.data.accessToken).toBeDefined();
        expect(refreshRes.body.data.user.email).toBe(sampleUser.email);

        // Naya accessToken protected /me route par kaam karna chahiye
        const meRes = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${refreshRes.body.data.accessToken}`);

        expect(meRes.status).toBe(200);
        expect(meRes.body.data.user.email).toBe(sampleUser.email);
    });

    it("should return 401 when refreshToken cookie is missing", async () => {
        const res = await request(app).post("/api/auth/refresh");

        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
    });

    it("should return 401 when refreshToken is invalid or tampered", async () => {
        const res = await request(app)
            .post("/api/auth/refresh")
            .set("Cookie", ["refreshToken=invalid.jwt.token"]);

        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
    });

    it("should return 401 when refreshToken has been blacklisted by logout", async () => {
        const regRes = await request(app).post("/api/auth/register").send(sampleUser);
        const refreshCookie = extractRefreshCookie(regRes);
        const rawToken = refreshCookie.replace("refreshToken=", "");
        issuedTokens.push(rawToken);

        const logoutRes = await request(app)
            .post("/api/auth/logout")
            .set("Cookie", [refreshCookie]);
        expect(logoutRes.status).toBe(200);

        const refreshRes = await request(app)
            .post("/api/auth/refresh")
            .set("Cookie", [refreshCookie]);

        expect(refreshRes.status).toBe(401);
        expect(refreshRes.body.success).toBe(false);
    });
});
