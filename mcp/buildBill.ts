import { createId } from "@core/ids";
import { encodeBillFragment } from "@core/shareLink";
import { billSchema, receiptSchema, type Bill } from "@core/types";
import type { CreateBillInput } from "@mcp/toolInput";

export async function buildBill(input: CreateBillInput, appOrigin: string) {
  const personIds = new Map(input.people.map((person) => [person.name, createId()]));

  if (personIds.size !== input.people.length) {
    throw new Error("Person names must be unique");
  }

  const timestamp = Date.now();

  const bill: Bill = billSchema.parse({
    id: createId(),
    title: input.title,
    persons: input.people.map((person) => ({
      id: personIds.get(person.name)!,
      name: person.name,
    })),
    receipts: input.receipts.map((receipt) => {
      const paidBy = receipt.paidBy ? personIds.get(receipt.paidBy) : null;

      if (receipt.paidBy && !paidBy) throw new Error(`Unknown payer: ${receipt.paidBy}`);

      return receiptSchema.parse({
        id: createId(),
        name: receipt.name,
        paidBy,
        items: receipt.items.map((item) => ({
          id: createId(),
          name: item.name,
          costCents: item.costCents,
          quantity: item.quantity,
          personIds: item.personNames.map((name) => {
            const id = personIds.get(name);

            if (!id) throw new Error(`Unknown person: ${name}`);

            return id;
          }),
        })),
        tax: receipt.tax,
        taxMode: receipt.taxMode,
        tip: receipt.tip,
        tipMode: receipt.tipMode,
      });
    }),
    createdAt: timestamp,
    updatedAt: timestamp,
  });

  const fragment = await encodeBillFragment(bill);

  return {
    bill,
    fragment,
    url: `${appOrigin}/view?theme=flat${fragment}`,
  };
}
