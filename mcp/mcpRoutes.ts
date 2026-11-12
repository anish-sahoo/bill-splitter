import { createMcpHandler } from "agents/mcp/server";
import type { Hono } from "hono";
import { createMcpServer } from "./mcpServer";
import type { Env } from "./workerBindings";

export function registerMcpRoutes(app: Hono<Env>) {
  app.all("/mcp", (context) => {
    const handler = createMcpHandler(() => createMcpServer(context.env.APP_ORIGIN), {
      route: "/mcp",
      legacy: "reject",
    });

    return handler(context.req.raw, context.env, context.executionCtx);
  });
}
