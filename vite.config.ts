import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: process.env.SITE_BASE || "/mayadeviwebsite/",
  plugins: [react(), tailwind()],
  build: { chunkSizeWarningLimit: 1200 },
});
