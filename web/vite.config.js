import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
// sample mode (src/lib/sample/) answers /api/ in the browser; with no proxy, a request
// that escapes the shim gets the dev server's own 404, never the real library
var sample = process.env.VITE_SAMPLE === "1";
export default defineConfig({
    plugins: [react()],
    resolve: { alias: { "@": path.resolve(__dirname, "src") } },
    server: {
        port: 5173,
        proxy: sample ? undefined : { "/api": "http://127.0.0.1:8000" },
    },
    build: {
        rollupOptions: {
            output: {
                // React and the router change only on an upgrade, so they cache apart from app code;
                // the icons go in one chunk instead of 20 tiny ones that each cost a request
                manualChunks: function (id) {
                    if (/node_modules[\/](react|react-dom|react-router|react-router-dom|scheduler|@remix-run)[\/]/.test(id))
                        return "react";
                    if (id.includes("lucide-react"))
                        return "icons";
                },
            },
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
    },
});
