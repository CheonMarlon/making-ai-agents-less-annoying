---
name: dont-break-my-shit
description: "Preserve existing behavior during refactors, redesigns and targeted fixes when adjacent interactions could disappear."
---

# Fix one thing without breaking five others

1. Trace the requested change from its entry point to state, storage, requests and dependent views. Read local guidance and inspect existing changes. Mark the intended difference so a deliberate feature removal stays removed.

2. Before editing, list the small set of behaviors at risk. Include invisible contracts such as focus return, keyboard access, permissions, deep links and persisted state where relevant. Record each as setup → action → observable result.

3. Run the cheapest meaningful baseline against the starting tree. Save exact inputs, viewport, role, command and any existing failures. If execution is unavailable, record source locations and label the baseline inferred. Never reset someone’s work to manufacture a clean run.

4. Make the narrowest coherent change. Retain event handlers, accessible names, stable keys and external interfaces unless the task changes them. Add a focused regression check where the project supports it.

5. Repeat the same probes and test the new behavior separately. Inspect the diff for deleted branches and weakened coverage. Repair newly introduced regressions and rerun. Isolate pre-existing failures with evidence.

## Deliver

Report the requested delta and a compact before / after / evidence table. Distinguish preserved, changed intentionally, regressed, pre-existing failure and unverified. Name the next manual probe for any critical gap.

## Boundary

A passing build cannot establish keyboard, mobile or authentication behavior. A baseline can miss unobserved paths.
