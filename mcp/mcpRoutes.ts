import { createMcpHandler } from "agents/mcp/server";
import type { Hono } from "hono";
import { createMcpServer } from "./mcpServer";
import type { Env } from "./workerBindings";

const handler = createMcpHandler(createMcpServer, {
  route: "/mcp",
  legacy: "reject",
});

export function registerMcpRoutes(app: Hono<Env>) {
  app.all("/mcp", (context) => handler(context.req.raw, context.env, context.executionCtx));
}
