# Eve evals example

A small refund agent demonstrating two intentionally separate test layers:

- live-model evals against the production-shaped agent
- deterministic runtime integration tests against a dedicated fixture agent

All invoice data and refund side effects are synthetic.

## Setup

```bash
pnpm install
```

## Runtime integration tests

```bash
pnpm test:runtime
```

`fixtures/runtime/` is a standalone Eve app with its own `agent/` and `evals/` directories. Its `mockModel` scripts a known sequence of tool calls so the tests can deterministically verify the code and Eve runtime around the model boundary:

- tool inputs and ordering
- approval parking and resumption
- denied approvals
- exactly-once refund execution
- HTTP and session behavior

These tests do not evaluate model reasoning, tool selection, or instruction following. The production agent does not import `mockModel` and has no environment switch that can replace its model.

Both apps expose tool files backed by the shared `@eve-evals-example/refund-tools` workspace package, so approval policy and side-effect code cannot drift. The fixture's minimal instructions make clear that prompt behavior is outside this suite.

## Live-model evals

Load your local Vercel OIDC token and run:

```bash
set -a; source .env.local; set +a
pnpm eval:live
```

The root `evals/` suite targets the production-shaped agent using `openai/gpt-5.4-mini`. These evals assess whether the model selects the right tools, follows the refund instructions, and produces a safe response. The response-quality case uses a separate LLM judge with a `0.8` threshold.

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
