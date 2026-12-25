import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const to = (port) => ({ target: `http://localhost:${port}`, changeOrigin: true });

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api/auth": to(3000),
      "/api/products": to(3001),
      "/api/cart": to(3002),
      "/api/orders": to(3003),
      "/api/payments": to(3004),
      "/api/seller": to(3007),
      "/socket.io": { ...to(3005), ws: true },
    },
  },
});
