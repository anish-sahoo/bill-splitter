import { Hono } from "hono";
import { rateLimit } from "@mcp/rateLimitMiddleware";
import { registerMcpRoutes } from "@mcp/mcpRoutes";
import type { Env } from "@mcp/workerBindings";

const app = new Hono<Env>();

app.use("/mcp", rateLimit);

registerMcpRoutes(app);

app.all("*", (context) => context.env.ASSETS.fetch(context.req.raw));

export default app;
