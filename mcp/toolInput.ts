import { z } from "zod";

const percent = (what: string) =>
  z
    .number()
    .min(0)
    .optional()
    .describe(
      `Percent of the item subtotal, e.g. 8.875 for 8.875%. Omit if you give ${what}Cents.`,
    );

const cents = (what: string) =>
  z
    .number()
    .int()
    .min(0)
    .optional()
    .describe(
      `Amount in integer cents, e.g. 712 for $7.12. Use this when the receipt prints the amount. Omit if you give ${what}Percent.`,
    );

const splitMode = (what: string, fallback: "proportional" | "even") =>
  z
    .enum(["proportional", "even"])
    .default(fallback)
    .describe(`How ${what} is shared: "proportional" to what each person ordered, or "even".`);

export const createBillInput = z.strictObject({
  title: z.string().max(160).default("Bill"),
  people: z.array(z.strictObject({ name: z.string().trim().min(1).max(120) })).min(1),
  receipts: z
    .array(
      z.strictObject({
        name: z.string().max(120).default(""),
        paidBy: z
          .string()
          .trim()
          .min(1)
          .nullable()
          .optional()
          .describe("Name of the person who paid, matching a name in people."),
        items: z.array(
          z.strictObject({
            name: z.string().max(120).default(""),
            costCents: z
              .number()
              .int()
              .min(0)
              .describe("Total for this line in integer cents (unit price × quantity)."),
            quantity: z.number().int().min(1),
            personNames: z
              .array(z.string().trim().min(1).max(120))
              .describe("Names of the people sharing this item, matching names in people."),
          }),
        ),
        taxPercent: percent("tax"),
        taxCents: cents("tax"),
        taxMode: splitMode("tax", "proportional"),
        tipPercent: percent("tip"),
        tipCents: cents("tip"),
        tipMode: splitMode("tip", "even"),
      }),
    )
    .min(1),
});

export type CreateBillInput = z.infer<typeof createBillInput>;
