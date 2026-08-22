import { defineAgent } from "eve";

const testModelModule = process.env.EVE_TEST_MODEL_MODULE;

// use mock model when running non-e2e tests
// dynamic import is used to avoid bundling testing code
const config = testModelModule
  ? {
      model: (await import(testModelModule)).refundMockModel,
      modelContextWindowTokens: 32_000,
    }
  : {
      model: "openai/gpt-5.6-terra",
    };

export default defineAgent(config);
