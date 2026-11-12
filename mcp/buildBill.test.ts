import { describe, expect, it } from "vitest";
import { decodeBill } from "@core/shareLink";
import { buildBill } from "@mcp/buildBill";

describe("MCP bill creation", () => {
  it("creates a valid bill and share fragment from receipt details", async () => {
    const result = await buildBill(
      {
        title: "Dinner",
        people: [{ name: "Ana" }, { name: "Ben" }],
        receipts: [
          {
            name: "Cafe",
            paidBy: "Ana",
            items: [
              { name: "Soup", costCents: 1200, quantity: 1, personNames: ["Ana"] },
              { name: "Tea", costCents: 500, quantity: 1, personNames: ["Ben"] },
            ],
            tax: 5,
            taxMode: "proportional",
            tip: 0,
            tipMode: "even",
          },
        ],
      },
      "https://bills.asahoo.dev",
    );

    expect(result.bill.title).toBe("Dinner");
    expect(result.url).toBe(`https://bills.asahoo.dev/view?theme=flat${result.fragment}`);
    expect(await decodeBill(result.fragment.slice(1))).toEqual(result.bill);
    expect(result.bill.receipts[0]?.items[0]?.personIds).toEqual([result.bill.persons[0]?.id]);
  });

  it("rejects assignments to unknown people", async () => {
    await expect(
      buildBill(
        {
          title: "Dinner",
          people: [{ name: "Ana" }],
          receipts: [
            {
              name: "Cafe",
              items: [{ name: "Tea", costCents: 500, quantity: 1, personNames: ["Ben"] }],
              tax: 0,
              taxMode: "proportional",
              tip: 0,
              tipMode: "even",
            },
          ],
        },
        "https://bills.asahoo.dev",
      ),
    ).rejects.toThrow("Unknown person: Ben");
  });
});
