import { defineEval } from "eve/evals";
import { includes } from "eve/evals/expect";

export default defineEval({
  description: "The HTTP/session path works without exposing billing side effects.",
  tags: ["runtime", "smoke"],
  async test(t) {
    await t.send("Hello!");

    t.succeeded();
    t.usedNoTools();
    t.check(t.reply, includes("Acme Support"));
  },
});
