import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": { target: "http://localhost:3000", changeOrigin: true }
    }
  },
  build: {
    // Ensure SW and manifest are copied from public/
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
        }
      }
    }
  }
});
