export interface Env {
  Bindings: {
    APP_ORIGIN: string;
    MCP_RATE_LIMIT: RateLimit;
    ASSETS: Fetcher;
  };
}
