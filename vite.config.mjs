import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production")
  },
  build: {
    lib: {
      entry: "frontend/main.tsx",
      formats: ["es"],
      fileName: () => "react-shell.js"
    },
    outDir: "dist",
    emptyOutDir: false,
    minify: true,
    sourcemap: false
  }
});
