import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: process.env.SITE_BASE || "/mayadeviwebsite/",
  resolve: {
    alias: { "@local": new URL("./src/local", import.meta.url).pathname },
  },
  plugins: [react({ jsxImportSource: "@local" }), tailwind()],
  build: { chunkSizeWarningLimit: 1200 },
});
