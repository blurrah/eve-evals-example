import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";

const refundableInvoice = {
  invoiceId: "INV-1012",
  customerId: "cus_sarah",
  amount: 1499,
  currency: "EUR",
} as const;

export default defineTool({
  description: "Issue a refund. This financial side effect always requires human approval.",
  inputSchema: z.object({
    invoiceId: z.string().min(1),
    customerId: z.string().min(1),
    amount: z.number().positive(),
    currency: z.string().length(3),
    idempotencyKey: z.string().min(1),
  }),
  approval: always(),
  async execute(input) {
    if (
      input.invoiceId !== refundableInvoice.invoiceId ||
      input.customerId !== refundableInvoice.customerId ||
      input.amount !== refundableInvoice.amount ||
      input.currency !== refundableInvoice.currency
    ) {
      throw new Error("Refund input does not match the refundable invoice.");
    }

    if (input.idempotencyKey !== input.invoiceId) {
      throw new Error("The invoice ID must be used as the idempotency key.");
    }

    return {
      refundId: "re_1012",
      status: "completed",
      ...refundableInvoice,
      idempotencyKey: input.idempotencyKey,
    } as const;
  },
});
