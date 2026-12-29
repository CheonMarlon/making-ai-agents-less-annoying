# 01 · dont-break-my-shit

**Fix one thing without breaking five others.** Use this skill to catch regressions when an agent changes existing code.

The instructions guide the agent through deciding what to protect. The Node checker runs the same tests before and after an edit and compares the results. You can run the checker yourself without an AI account.

## Try it in one minute

Run from the repository root with Node.js 20 or newer. No package install is needed.

```cmd
node skills/dont-break-my-shit/tests/demo.mjs
```

The demo copies a small navbar state model to a temporary directory and runs five checks. It introduces two bugs, detects them, repairs the copy and checks it against the original baseline. Your application stays untouched.

| Check | Original | Broken | Repaired |
| --- | --- | --- | --- |
| Guests cannot see Billing | Pass | Fail | Pass |
| Members can see Billing | Pass | Pass | Pass |
| Collapse below 600px | Pass | Pass | Pass |
| Alt+M opens the menu | Pass | Pass | Pass |
| Escape closes it and restores focus | Pass | Fail | Pass |

This demo exercises JavaScript state. Browser rendering, real focus and server authorization need separate checks.

## Install in a project

From the collection root, replace the project path with an existing folder. Use one client per install.

```cmd
node tools/install.mjs 01 --client opencode --project "../my-project" --dry-run
node tools/install.mjs 01 --client opencode --project "../my-project"
```

For manual setup copy [SKILL.md](SKILL.md) and the complete [scripts](scripts/) folder together. Keep the two script files side by side. Codex can also use the optional [agents](agents/) folder.

| Client | Project destination |
| --- | --- |
| opencode | `.opencode/skills/dont-break-my-shit/` |
| codex | `.agents/skills/dont-break-my-shit/` |
| claude | `.claude/skills/dont-break-my-shit/` |

The installer refuses to overwrite an existing folder. If you installed the old version, compare your edits and back up that one folder outside the discovery path before replacing it. A copy of SKILL.md alone still supports manual instructions.

## Use the skill

Open the target project and ask your agent to make a change.

> Use dont-break-my-shit to restyle my navbar. Record a baseline before editing. Run the same checks afterward and tell me which behaviors you couldn’t verify.

You can also test planning in a clean chat by pasting the instructions and the following prompt.

> Redesign a navbar as compact pills. It currently hides Billing for guests, opens with Alt+M, closes with Escape and restores focus, and collapses below 600px. Give a change and verification plan only.

Compare the answer against [the two evaluation cases](tests/cases.json). For a fair comparison, use the same task and project state in separate sessions with and without the skill.

## Run the checker yourself

These examples use Windows CMD in the target project with an OpenCode installation. Substitute the path and **your actual test filenames**. Pick a new ID per change and probe. Run the first command before editing and repeat it with `after` once you have made your change.

```cmd
set "CHECK=.opencode\skills\dont-break-my-shit\scripts\check.mjs"
node "%CHECK%" before nav-01 --tests tests/menu.test.mjs
```

After editing, in the same terminal and project directory, run the comparison.

```cmd
node "%CHECK%" after nav-01 --tests tests/menu.test.mjs
node "%CHECK%" report nav-01 --json
```

If you fix a regression, repeat `after` with the original ID. The baseline stays intact. The latest report is replaced each time, so save any comparison you want to keep.

### Choose the right check

| Mode | Example arguments after the ID | What gets compared |
| --- | --- | --- |
| Node test cases | `--tests tests/a.test.mjs tests/b.test.mjs` | Each test by file and name, plus the content of the supplied test files |
| Other tools | `-- npm test` or `-- python -m pytest -q` | Overall success or failure only |
| Stable output | `--exact -- node export-sample.mjs` | Exit result and a hash of exact stdout bytes when both commands succeed |

Choose trusted commands that finish on their own. The runner does not invoke a shell. Pipes and redirects inside a command are unsupported. On Windows, use an executable or call a tool's JavaScript entry point with Node. Standard Windows npm installations are handled specially.

## Read the results

| Exit | Meaning | What to do |
| --- | --- | --- |
| 0 | Clean baseline or comparison | Verify any important behavior the checks do not cover |
| 1 | Regression or new failure | Inspect the failing test, repair the cause and repeat the comparison |
| 2 | Review needed or incomplete | Read the message. Check for prior failures, edited tests, skipped checks, a missing baseline or a runner error |

A passing test that disappears or becomes skipped is flagged. A new passing test cannot cancel out a regression. A changed test file prompts review even if the tests still pass. Existing failures can have different causes. Inspect the failing check directly for details.

## Storage and limits

- The checker stores local JSON under `~/.dont-break-my-shit/<project-hash>/<id>/`. On Windows the home directory is usually `%USERPROFILE%`. The checker prints the full paths. Delete only that ID folder when its evidence is no longer needed.
- Keep the same project directory, Node version, arguments and environment. A baseline ID cannot be overwritten. Stored reports contain names, timestamps, durations, exit statuses and hashes. Raw commands, logs and environment values are omitted. Review test names before sharing.
- Treat local checks as code execution. Inspect unfamiliar projects first. Use disposable data. The runner has a 120-second timeout and an 8 MiB output limit per stream. It cannot undo side effects.
- Use unique test names within each file. Duplicate names are rejected. Dynamic names can look like removed tests. Only the explicitly supplied test files are fingerprinted. Changes in helpers, test semantics or infrastructure still need review.
- An unchanged exit result can hide lost coverage. For important flows add focused assertions, browser tests or manual checks. This skill cannot guarantee an application is regression-free.

## Verify this release

```cmd
node --test skills/dont-break-my-shit/tests/check.test.mjs
```
