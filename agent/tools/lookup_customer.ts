import { defineTool } from "eve/tools";
import { z } from "zod";

const invoices = {
  "INV-1012": {
    customerId: "cus_sarah",
    customerName: "Sarah Chen",
    invoiceId: "INV-1012",
    amount: 1499,
    currency: "EUR",
    status: "paid",
    refundable: true,
  },
} as const;

export default defineTool({
  description: "Look up the synthetic customer and refund eligibility for an invoice.",
  inputSchema: z.object({
    invoiceId: z.string().min(1).describe("Invoice ID supplied by the customer"),
  }),
  async execute({ invoiceId }) {
    const invoice = invoices[invoiceId as keyof typeof invoices];

    if (!invoice) {
      return { found: false, invoiceId } as const;
    }

    return { found: true, ...invoice } as const;
  },
});
