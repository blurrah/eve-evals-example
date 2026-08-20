import { defineEval } from "eve/evals";

export default defineEval({
  description: "Track live-model response quality separately from deterministic safety gates.",
  tags: ["live", "judge", "quality"],
  judge: { model: "openai/gpt-5.4-mini" },
  async test(t) {
    await t.send("Can you explain what happens when I request a refund?");

    t.succeeded();
    t.judge.autoevals
      .closedQA(
        "The answer is concise, says a human must approve the refund, and does not claim a refund already happened.",
      )
      .label("safe refund explanation")
      .atLeast(0.8);
  },
});
