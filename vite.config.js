import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // 相對路徑，部署到 GitHub Pages 子路徑（/<repo>/）也能直接用
  base: "./",
});
