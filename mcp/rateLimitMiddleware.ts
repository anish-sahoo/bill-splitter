import type { MiddlewareHandler } from "hono";
import type { Env } from "./workerBindings";

export const rateLimit: MiddlewareHandler<Env> = async (context, next) => {
  const ip = context.req.header("cf-connecting-ip") ?? "unknown";
  const { success } = await context.env.MCP_RATE_LIMIT.limit({ key: ip });

  if (!success) return context.text("Rate limit exceeded", 429);

  await next();
};
