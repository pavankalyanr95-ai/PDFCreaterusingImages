import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "frontend/document-editor.ts",
      formats: ["es"],
      fileName: () => "document-editor.js"
    },
    outDir: "dist",
    emptyOutDir: false,
    minify: true,
    sourcemap: false
  }
});
