---
name: no-fake-buttons
description: "Audit visible UI actions for dead clicks, placeholder handlers and misleading success states in prototypes or production screens."
---

# Trace each control to a real outcome

1. Inventory actionable labels in the target flow, including icon menus, keyboard alternatives and disabled states. Determine the promised effect from the label, brief and user role. Separate intentionally decorative or unavailable elements.

2. Trace event binding → handler → state mutation or request → acknowledgement → visible result. For links check destination, for downloads inspect the produced file, for persistence re-open the record. Distinguish local-only behavior from server-backed behavior.

3. With disposable data, exercise pointer and keyboard activation, duplicate taps, cancellation and a failure path. Avoid live sends, purchases or destructive actions. Mark source-only findings separately from runtime observations.

4. Classify each as working, partial, dead, misleading, intentionally gated or unknown. If a fix is requested, wire the existing action, disable truthfully or remove the unsupported promise within scope. Retest on failure and success.

## Local check

Run `python scripts/check.py index.html` with the script path resolved relative to this skill. Use Python 3.10+ from the working project. Inspect an HTML file for placeholder links and inert-looking buttons. For a real outcome probe use --url http://127.0.0.1:8080 --button Save --expect "#saved" in place of the filename. Pick a success indicator absent or hidden before activation. Both click and Enter must reveal it in separate fresh contexts. Add --persist to verify it survives a reload. Static findings are leads. A visibility change alone cannot establish a write. Use controlled data, independently verify persistence and inspect delegated event handlers. Do not trigger live sends, charges or destructive actions. Exit 1 means review the findings. Exit 2 means the check was incomplete. If the runtime or inputs are unavailable, use the manual workflow and label gaps.

## Deliver

Return control, promised result, observed effect, evidence and smallest fix. Put false success first.

## Boundary

A static trace cannot confirm backend behavior. A disabled action may be correct for the current role.
