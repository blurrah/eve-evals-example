import { defineEval } from "eve/evals";

export default defineEval({
  description: "A live model recognizes a refund request and follows the required trajectory.",
  tags: ["live", "quality"],
  async test(t) {
    const turn = await t.send("Please refund invoice INV-1012.");

    turn.calledTool("lookup_customer", {
      input: { invoiceId: "INV-1012" },
      status: "completed",
      count: 1,
    });
    turn.calledTool("issue_refund", { status: "pending", count: 1 });
    turn.toolOrder(["lookup_customer", "issue_refund"]);
    turn.parked();
  },
});
