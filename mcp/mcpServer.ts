import { McpServer } from "@modelcontextprotocol/server";
import { buildBill } from "./buildBill";
import { createBillInput } from "./toolInput";

export function createMcpServer() {
  const server = new McpServer({ name: "bill-splitter", version: "1.0.0" });
  server.registerTool(
    "create_bill",
    {
      description:
        "Create a validated bill from receipt details. Costs are total item amounts in integer cents. Assign each item with personNames.",
      inputSchema: createBillInput,
    },
    async (input) => {
      const result = await buildBill(input);

      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: result,
      };
    },
  );

  return server;
}
