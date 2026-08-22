# Eve evals example

A small refund agent demonstrating two intentionally separate test layers against the same agent filesystem:

- deterministic runtime integration tests with a mock model
- live-model evals with the production model

All invoice data and refund side effects are synthetic.

## Setup

```bash
pnpm install
```

## Runtime integration tests

```bash
pnpm test:runtime
```

The runtime suite starts the root Eve app with `EVE_TEST_MODEL_MODULE` pointing to `evals/fixtures/refund-mock-model.ts`. `agent/agent.ts` imports that module at runtime; because the path comes from the environment, the test model stays outside the production bundle. The rest of the agent—including its instructions, discovered tools, approval policy, and side-effect code—is the production agent filesystem.

The deterministic script verifies the code and Eve runtime around the model boundary:

- tool discovery, inputs, and ordering
- approval parking and resumption
- denied approvals
- exactly-once refund execution
- HTTP and session behavior

These tests do not evaluate model reasoning, tool selection, or instruction following. They replace only the model boundary and exercise the same agent files used by live runs.

## Live-model evals

Load your local Vercel OIDC token and run:

```bash
set -a; source .env.local; set +a
pnpm eval:live
```

The live suite runs the root agent with `openai/gpt-5.4-mini`. These evals assess whether the model selects the right tools, follows the refund instructions, and produces a safe response. The response-quality case uses a separate LLM judge with a `0.8` threshold.

## CI

- `.github/workflows/evals-pr.yml` runs deterministic runtime integration tests on pull requests.
- `.github/workflows/evals-live.yml` runs three advisory live-model trials nightly or on demand.

Keep deterministic safety checks required. Keep live and judge-based evals advisory until their variance and thresholds are calibrated.

## Other commands

```bash
pnpm typecheck
pnpm eval:list
pnpm exec eve dev
```
