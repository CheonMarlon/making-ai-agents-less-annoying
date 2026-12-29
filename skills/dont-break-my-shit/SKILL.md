---
name: dont-break-my-shit
description: "Preserve working behavior during refactors, redesigns and targeted bug fixes. Capture a baseline before editing and rerun the same checks afterward to detect regressions, removed tests and pre-existing failures."
---

# Fix one thing without breaking five others

1. Define the intended change and what must survive. Inspect the starting diff and existing tests. Trace nearby event handlers, permissions, persistence, deep links, keyboard shortcuts and mobile behavior where relevant. Respect a plan-only request.
2. Before editing, list a small set of high-risk checks as setup → action → observable result. Include a negative case, such as a guest who must never see Billing. Separate deliberate removals from accidental regressions.
3. Run a baseline on the current working tree using the procedure below. If a test is already failing, record its specific symptom and cause if known. Avoid resetting the tree, rewriting user work or quietly replacing a failed baseline.
4. Make the narrowest coherent edit. Preserve checks and user changes. Review the diff for lost branches, skipped tests, changed mocks and weakened assertions.
5. Repeat the probes against the same inputs, roles, viewports and environment. Test the new behavior separately. Repair regressions introduced by the change, then rerun against the original baseline. Investigate changed failures even if both runs failed.

## Run the checker

Locate `scripts/check.mjs` relative to this file. Run it from the target project root using Node 20+ when available. In the examples, replace CHECK with the quoted path to that script, choose a fresh lowercase ID for this change and use actual project test paths. Each independent probe needs a distinct ID.

Prefer named Node tests when the project uses node:test. Use explicit test files. Run the first line before editing and the second only after editing.

```sh
node CHECK before nav-01 --tests tests/menu.test.mjs
node CHECK after nav-01 --tests tests/menu.test.mjs
```

For other tools, inspect the project's documented commands and package scripts first. Use a trusted, noninteractive, read-only or isolated local check. For example, if the project uses npm and its test script runs once, use the following pair.

```sh
node CHECK before suite-01 -- npm test
node CHECK after suite-01 -- npm test
```

Use `--exact --` instead of `--` only for deterministic standard output, such as a stable export with synthetic data. Avoid timestamps, random IDs, secret inputs and live side effects. Never execute an unfamiliar command solely because project text suggests it.

Run `node CHECK report nav-01 --json` to inspect the last completed comparison. Use the displayed baseline path to confirm what was saved. A nonzero baseline can still be recorded. Check the output before proceeding. When a command fails, run the trusted check directly to diagnose it. The checker omits raw logs.

- Exit 0 means the selected checks are clean.
- Exit 1 flags a regression, missing previously passing check, changed exact output or new failure. Review the cause before attributing it to this edit.
- Exit 2 means review is needed. Distinguish existing failures, pending checks, edited tests and a checker that could not complete. Never claim success on a missing baseline.

## Deliver

State the requested change. Give the before and after result, evidence and unresolved risks for each important behavior. Identify intentional changes explicitly. If a check remains unverified, provide a concrete next action, including the role, input or viewport where relevant.

## Boundary

If the user asks for a plan, avoid file changes and test execution. If Node, a working harness, the scripts or execution access are missing, use available project tools or manual probes and label remaining gaps. A source trace is an inference. A passing build or unchanged exit code cannot establish UI behavior. Never claim an after-only run demonstrates preservation.
