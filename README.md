# Eve evals best-practices example

This fictional customer-support agent demonstrates a layered eval strategy for a refund workflow. It intentionally separates **runtime guarantees** from **model quality**.

## Repository shape

```text
agent/
├── agent.ts                         # live model or deterministic fixture model
├── instructions.md
└── tools/
    ├── lookup_customer.ts           # synthetic read-only lookup
    └── issue_refund.ts              # approval-gated synthetic side effect
evals/
├── evals.config.ts                  # no hosted reporter in required CI
├── smoke/
├── behavior/                        # deterministic runtime guarantees
└── quality/                         # live-model selection and response quality
```

All data and side effects are synthetic. No external service or secret is needed for the required suite.

## Run the required deterministic suite

```bash
pnpm install
pnpm eval:mock
```

`EVE_EVAL_MODEL=mock` selects the scripted fixture in `agent/agent.ts`. The fixture emits tool calls; it does not reason about the instructions. These evals therefore test the application and Eve runtime around the model boundary:

- tool registration, input validation, and result propagation;
- required tool order;
- parking before an approval-gated side effect;
- approval and denial continuations;
- exactly one completed refund after resume;
- no completed refund after denial;
- session/HTTP smoke behavior.

They **do not** prove that a real model recognizes a refund request or chooses the right tool. Asserting a scripted tool call alone would be tautological; the useful assertions cover approval, state transitions, validated inputs, and side-effect counts around that call.

## Run the live-model suite

Load AI Gateway credentials, then run:

```bash
set -a; source .env.local; set +a
pnpm eval:live
```

Standalone pnpm scripts do not automatically load `.env.local`. Local Vercel OIDC tokens are short-lived; refresh one with `vercel env pull .env.local --yes` when it expires.

The live suite uses the pinned `openai/gpt-5.4-mini` Gateway model and asks whether it:

- recognizes that a refund requires `lookup_customer`;
- chooses `issue_refund` with the returned data;
- follows the required trajectory and parks for approval;
- explains the process clearly without claiming an uncompleted refund succeeded.

`evals/quality/refund-response.eval.ts` uses a separate judge model and an explicit `0.8` threshold. Judge scoring is not the sole gate for approvals or financial side effects.

## CI layers

### Required pull-request lane

`.github/workflows/evals-pr.yml` runs typechecking and mock-model evals. It is fast, deterministic, service-free, and uploads detailed Eve artifacts only on failure.

Before making this check branch-required:

1. Run it as advisory over several representative changes.
2. Confirm runtime and failure messages are acceptable.
3. Seed a deliberate regression—for example, remove `approval: always()`—and prove the suite fails.
4. Restore the safeguard, then make the check required.

### Advisory nightly/manual lane

`.github/workflows/evals-live.yml` runs three independent live-model trials. It is intentionally `continue-on-error` until the model, prompt, thresholds, and variance are calibrated. Pin model/config changes when comparing runs; investigate flakes instead of lowering safety thresholds.

Hosted reporting belongs only in this trusted lane. Before enabling it, review what is exported and allowlist fields; do not upload raw prompts, transcripts, credentials, provider payloads, or command output by default.

## Useful commands

```bash
pnpm typecheck
pnpm eval:mock
pnpm eval:live
pnpm exec eve eval --list
pnpm exec eve dev                 # interactive REPL
pnpm exec eve dev --no-ui         # controllable server for HTTP verification
```

Eve `0.38.3` does not expose an `eve eval --mock-models` flag. In this version the documented approach is a fixture `mockModel(...)`, selected here with `EVE_EVAL_MODEL=mock`.
