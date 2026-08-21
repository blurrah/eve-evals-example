import { defineEvalConfig } from "eve/evals";

export default defineEvalConfig({
  maxConcurrency: 4,
  timeoutMs: 60_000,
  // This fixture suite is deterministic and does not export transcripts.
});
