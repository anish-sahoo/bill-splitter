# Deploying

The app and MCP endpoint deploy together to Cloudflare Workers. Cloudflare
settings live in `cloudflare.config.ts`; the app is served as static assets and
the Worker handles `/mcp`.

```sh
npm run deploy
```

This runs the TypeScript check and Vite build, then deploys with the Cloudflare
CLI. `cloudflare.config.ts` defines the Worker, static asset routing, and MCP
rate-limit binding.

First time only, authenticate the Cloudflare CLI:

```sh
npx cf auth login
```

## MCP tool

Connect an MCP client to the deployed `/mcp` endpoint using the 2026-07-28
stateless protocol. The public server exposes `create_bill`. The LLM should
interpret the receipt and provide the bill title, people, receipts, item costs
in integer cents, quantities, item assignments by person name, payer, tax, tip,
and split modes.

The tool returns the validated bill, its URL fragment, and a ready-to-open share
link at `https://bills.asahoo.dev/view?theme=flat#...`. The app origin comes
from the `APP_ORIGIN` binding in `cloudflare.config.ts`. The bill is encoded in
the fragment and is not stored by the Worker.

The endpoint applies a per-IP limit of 60 requests per minute using Cloudflare's
Rate Limiting binding. This is approximate and enforced separately in each
Cloudflare location, so it is basic abuse control rather than a strict global
quota. Users sharing an IP also share the limit.
