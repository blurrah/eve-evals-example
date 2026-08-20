import { defineEvalConfig } from "eve/evals";

export default defineEvalConfig({
  maxConcurrency: 4,
  timeoutMs: 60_000,
  // Hosted reporters are intentionally omitted from the required suite.
  // Add one only in trusted CI, and review the data it exports first.
});
