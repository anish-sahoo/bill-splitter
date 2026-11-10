import { z } from "zod";

export const createBillInput = z.object({
  title: z.string().max(160).default("Bill"),
  people: z.array(z.object({ name: z.string().trim().min(1).max(120) })).min(1),
  receipts: z
    .array(
      z.object({
        name: z.string().max(120).default(""),
        paidBy: z.string().trim().min(1).nullable().optional(),
        items: z.array(
          z.object({
            name: z.string().max(120).default(""),
            costCents: z.number().int().min(0),
            quantity: z.number().int().min(1),
            personNames: z.array(z.string().trim().min(1).max(120)),
          }),
        ),
        tax: z.number().min(0).default(0),
        taxMode: z.enum(["proportional", "even"]).default("proportional"),
        tip: z.number().min(0).default(0),
        tipMode: z.enum(["proportional", "even"]).default("even"),
      }),
    )
    .min(1),
});

export type CreateBillInput = z.infer<typeof createBillInput>;
