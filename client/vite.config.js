import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// The source files use JSX in .js files, so tell esbuild to expect it
export default defineConfig({
  plugins: [react({ include: /\.js$/ })],
  esbuild: { loader: "jsx", include: /src\/.*\.js$/, exclude: [], jsx: "automatic" },
  optimizeDeps: { esbuildOptions: { loader: { ".js": "jsx" } } },
  server: { port: 3000, proxy: { "/api": "http://localhost:8000" } },
  build: { outDir: "build" },   // source maps are off by default
  test: { environment: "jsdom", globals: true, setupFiles: "src/setupTests.js" },
});
