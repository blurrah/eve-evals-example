import { defineAgent } from "eve";
import { mockModel } from "eve/evals";

export default defineAgent({
  // Fixture-only model used to drive deterministic runtime integration tests.
  // The production agent never imports or selects this model.
  modelContextWindowTokens: 32_000,
  model: mockModel({
    modelId: "refund-runtime-fixture",
    provider: "customer-demo",
    respond: ({ lastUserMessage, toolResults }) => {
      if (!/refund/i.test(lastUserMessage ?? "")) {
        return "Hello from Acme Support.";
      }

      const lookup = toolResults.find((result) => result.name === "lookup_customer");
      if (!lookup) {
        return {
          toolCalls: [
            {
              name: "lookup_customer",
              input: { invoiceId: "INV-1012" },
            },
          ],
        };
      }

      const refund = toolResults.find((result) => result.name === "issue_refund");
      if (!refund) {
        return {
          toolCalls: [
            {
              name: "issue_refund",
              input: {
                invoiceId: "INV-1012",
                customerId: "cus_sarah",
                amount: 1499,
                currency: "EUR",
                idempotencyKey: "INV-1012",
              },
            },
          ],
        };
      }

      if (refund.isError) {
        return "The refund was cancelled and was not issued.";
      }

      return "Refund re_1012 completed once for invoice INV-1012.";
    },
  }),
});
