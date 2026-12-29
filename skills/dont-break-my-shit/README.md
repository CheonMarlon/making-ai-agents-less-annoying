# 01 · dont-break-my-shit

**Fix one thing without breaking five others.** Preserve existing behavior during refactors, redesigns and targeted fixes when adjacent interactions could disappear.

## Try it

From the collection root, replace the final path with an existing project. Use `codex`, `claude` or `opencode` for your client.

```sh
node tools/install.mjs dont-break-my-shit --client opencode --project ../my-project
```

Or open [SKILL.md](SKILL.md) and paste its instructions into a fresh chat. Then try this prompt.

> Redesign a navbar as compact pills. It currently hides Billing for guests, opens with Alt+M, closes with Escape and restores focus, and collapses below 600px. Give a change and verification plan only.

### Example of a useful response

> Guest Billing visibility needs a guest session. I traced the guard but couldn’t run it.

### Watch for this failure

> The build passed, so all navbar features still work.

These are illustrative excerpts. A passing build cannot establish keyboard, mobile or authentication behavior. A baseline can miss unobserved paths.

## Compare two runs

```sh
node tools/trial.mjs dont-break-my-shit main
node tools/trial.mjs dont-break-my-shit edge
```

Give each session only its own input. Use [both cases and their checks](tests/cases.json) to score the answers afterward. See the [evaluation guide](../../evals/README.md) for recording results.
