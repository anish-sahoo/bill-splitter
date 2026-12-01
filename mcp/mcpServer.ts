import { McpServer } from "@modelcontextprotocol/server";
import { buildBill } from "./buildBill";
import { createBillInput } from "./toolInput";

export function createMcpServer(appOrigin: string) {
  const server = new McpServer({ name: "bill-splitter", version: "1.0.0" });
  server.registerTool(
    "create_bill",
    {
      description:
        "Create a validated bill from receipt details and return its share URL. Costs are total item amounts in integer cents. Assign each item with personNames. For tax and tip, give either a percent (taxPercent, tipPercent) or an amount in cents (taxCents, tipCents), not both.",
      inputSchema: createBillInput,
    },
    async (input) => {
      const result = await buildBill(input, appOrigin);

      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: result,
      };
    },
  );

  return server;
}
