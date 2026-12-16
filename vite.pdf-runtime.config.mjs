import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "frontend/pdf-runtime.ts",
      formats: ["es"],
      fileName: () => "pdf-runtime.js"
    },
    outDir: "dist",
    emptyOutDir: false,
    minify: true,
    sourcemap: false
  }
});
