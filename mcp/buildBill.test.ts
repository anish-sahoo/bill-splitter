import { describe, expect, it } from "vitest";
import { receiptTotals } from "@core/calc";
import { decodeBill } from "@core/shareLink";
import type { CreateBillInput } from "@mcp/toolInput";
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
            taxPercent: 5,
            taxMode: "proportional",
            tipPercent: 0,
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
              taxPercent: 0,
              taxMode: "proportional",
              tipPercent: 0,
              tipMode: "even",
            },
          ],
        },
        "https://bills.asahoo.dev",
      ),
    ).rejects.toThrow("Unknown person: Ben");
  });

  const receiptWith = (extra: Partial<CreateBillInput["receipts"][number]>): CreateBillInput => ({
    title: "Lunch",
    people: [{ name: "Ana" }, { name: "Ben" }],
    receipts: [
      {
        name: "",
        paidBy: "Ana",
        items: [{ name: "Plates", costCents: 3333, quantity: 1, personNames: ["Ana", "Ben"] }],
        taxMode: "proportional",
        tipMode: "even",
        ...extra,
      },
    ],
  });

  it("turns tax and tip amounts in cents into the same totals", async () => {
    for (const cents of [1, 277, 712, 999, 3332]) {
      const { bill } = await buildBill(
        receiptWith({ taxCents: cents, tipCents: cents + 1 }),
        "https://bills.asahoo.dev",
      );

      const totals = receiptTotals(bill.receipts[0]!);

      expect(totals.taxCents).toBe(cents);
      expect(totals.tipCents).toBe(cents + 1);
    }
  });

  it("rejects tax given as both a percent and an amount", async () => {
    await expect(
      buildBill(receiptWith({ taxPercent: 8, taxCents: 266 }), "https://bills.asahoo.dev"),
    ).rejects.toThrow("Give taxPercent or taxCents, not both");
  });
});
