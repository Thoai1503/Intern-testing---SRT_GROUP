import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// https://vite.dev/config/
//const API_URL_BASE = import.meta.env.VITE_API_URL;
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    proxy: {
      "/api": {
        target: "http://103.118.28.72:8013",
        changeOrigin: true,
        secure: false,
      },
      "/api/local": {
        target: "http://localhost:8013",
        changeOrigin: true,
        secure: false,
      },
      "/api/prod": {
        target: "https://todo-be.duckdns.org/",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
