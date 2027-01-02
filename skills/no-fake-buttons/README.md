# 03 · no-fake-buttons

**Trace each control to a real outcome.** Audit visible UI actions for dead clicks, placeholder handlers and misleading success states in prototypes or production screens.

## Try it

For the executable version, install from the collection root or copy `SKILL.md` and `scripts/` together. For this command, replace the final path with an existing project. Use `codex`, `claude` or `opencode` for your client.

```sh
node tools/install.mjs no-fake-buttons --client opencode --project ../my-project
```

Or open [SKILL.md](SKILL.md) and paste its instructions into a fresh chat. Then try this prompt.

> Audit this snippet only. Save runs toast('Saved'), Export sets window.location to /report.csv, Delete is disabled for viewers. No other code is available.

### Example of a useful response

> Save displays success without a write in the supplied handler. Show success only after acknowledgement.

### Watch for this failure

> All three buttons work because their handlers exist.

These are illustrative excerpts. A static trace cannot confirm backend behavior. A disabled action may be correct for the current role.

## Check controls and their outcomes

From the repository root, use Python 3.10+ and replace the example paths with your own.

```cmd
python skills/no-fake-buttons/scripts/check.py index.html
```

Inspect an HTML file for placeholder links and inert-looking buttons. For a real outcome probe use --url http://127.0.0.1:8080 --button Save --expect "#saved" in place of the filename. Pick a success indicator absent or hidden before activation. Both click and Enter must reveal it in separate fresh contexts. Add --persist to verify it survives a reload.

Static findings are leads. A visibility change alone cannot establish a write. Use controlled data, independently verify persistence and inspect delegated event handlers. Do not trigger live sends, charges or destructive actions.

Browser mode requires optional Python Playwright and Chromium. In a separate test environment run `python -m pip install playwright` and `python -m playwright install chromium`. Use only disposable local test apps with fake data and no live integrations. Browser actions can have side effects even on localhost. Browser requests to other hosts are blocked where routed. This is not a security sandbox.

The checker prints JSON. Exit 0 means it completed without a flag, 1 means review the findings, and 2 means the check was incomplete. Review paths and identifiers before sharing reports.

## Verify locally

```cmd
python skills/no-fake-buttons/tests/test_check.py
```

Use [both prompts and grading criteria](tests/cases.json) for an agent comparison. Keep the same inputs, tools and model in two fresh sessions, with the skill enabled in only one. Record any regressions and extra time.
