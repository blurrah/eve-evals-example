import { defineAgent } from "eve";

const testModelModule = process.env.EVE_TEST_MODEL_MODULE;
const model = testModelModule
  ? (await import(testModelModule)).refundMockModel
  : "openai/gpt-5.4-mini";

export default defineAgent({
  model,
  ...(testModelModule ? { modelContextWindowTokens: 32_000 } : {}),
});
