import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

// sample mode (src/lib/sample/) answers /api/ in the browser; with no proxy, a request
// that escapes the shim gets the dev server's own 404, never the real library
const sample = process.env.VITE_SAMPLE === "1";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: {
    port: 5173,
    proxy: sample ? undefined : { "/api": "http://127.0.0.1:8000" },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
