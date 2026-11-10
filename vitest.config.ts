import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "mcp/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
      "@mcp": new URL("./mcp", import.meta.url).pathname,
      "@core": new URL("./core", import.meta.url).pathname,
    },
  },
});
