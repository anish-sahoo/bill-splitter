import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "bill-splitter",
    entrypoint: "./mcp/index.ts",
    compatibilityDate: "2026-09-09",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/mcp"],
    },
    env: {
      ASSETS: bindings.assets(),
      APP_ORIGIN: bindings.text("https://bills.asahoo.dev"),
      MCP_RATE_LIMIT: bindings.rateLimit({
        namespace: "1001",
        simple: { limit: 60, period: 60 },
      }),
    },
  },
});
