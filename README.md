# Making AI Agents Less Annoying

You asked for a nicer navbar. Now guests can see Billing.

Thirty small, independent skills for the parts of working with an AI agent that keep going wrong. Pick one, try it on a task you know well, and tell me where it fails.

**30 days · 30 skills · 60 evaluation scenarios · MIT**

## Start with one

**No setup.** Open [Day 1](skills/dont-break-my-shit/SKILL.md), paste the instructions below the metadata into a fresh conversation, then ask for a change. For a fair comparison, try [the same task twice](evals/README.md).

**Using OpenCode, Codex or Claude Code?** Run these commands in the extracted collection with Node.js 20 or newer. Replace `../my-project` with an existing project directory. Quotes work for paths with spaces.

```sh
node tools/install.mjs --list
node tools/install.mjs 01 --client opencode --project "../my-project" --dry-run
node tools/install.mjs 01 --client opencode --project "../my-project"
```

Try this in that project with a fresh agent session.

> Use dont-break-my-shit to restyle the navigation as compact pills. Show me what you checked before and after.

| Client | Use with --client | Project destination |
| --- | --- | --- |
| [OpenCode](https://opencode.ai/docs/skills/) | `opencode` | `.opencode/skills/<name>/` |
| [Codex](https://developers.openai.com/codex/skills/) | `codex` | `.agents/skills/<name>/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `claude` | `.claude/skills/<name>/` |

Use a name like `unvendor`, a day number or `all`. Start with a single client and skill to reduce overlap. The installer copies the instructions and, for Codex, the UI metadata. It leaves examples and scoring criteria out of the project. No npm install, API key, network request or global setup is needed for these tools. Your agent may still use paid services.

**Manual install.** Create the destination folder named after the skill. Copy its `SKILL.md` there. The `agents/` folder is optional Codex metadata. Check your client's skill list and explicitly request the skill by name. Client permissions, versions and automatic selection vary.

**Update or remove.** The installer refuses existing destinations. Compare local edits first, then move only that skill's directory outside the discovery path. Run the installer again to update, or leave it out to uninstall. Check your project diff before sharing.

## The 30-day lineup

Each link opens the instructions for testers, an example and a failure to look for.

| Day | Skill | What it does |
| ---: | --- | --- |
| 01 | [dont-break-my-shit](skills/dont-break-my-shit/) | Fix one thing without breaking five others |
| 02 | [unvendor](skills/unvendor/) | Map what it takes to leave a provider |
| 03 | [no-fake-buttons](skills/no-fake-buttons/) | Trace each control to a real outcome |
| 04 | [dont-make-shit-up](skills/dont-make-shit-up/) | Keep unsupported details out of factual answers |
| 05 | [just-that](skills/just-that/) | Keep an edit inside its requested scope |
| 06 | [dependency-diet](skills/dependency-diet/) | Check what a new dependency would actually buy |
| 07 | [i-said-no](skills/i-said-no/) | Keep rejected ideas out of the next revision |
| 08 | [already-exists](skills/already-exists/) | Find the existing implementation before adding one |
| 09 | [stop-digging](skills/stop-digging/) | Break a loop of failed fixes with a new observation |
| 10 | [who-pays-for-this](skills/who-pays-for-this/) | Price the recurring work behind a feature |
| 11 | [read-the-damn-brief](skills/read-the-damn-brief/) | Trace every requirement to something you can check |
| 12 | [where-were-we](skills/where-were-we/) | Leave a handoff the next session can verify |
| 13 | [no-cheating](skills/no-cheating/) | Catch green tests that stopped checking the contract |
| 14 | [before-you-push](skills/before-you-push/) | Review exactly what Git is about to share |
| 15 | [citation-receipt](skills/citation-receipt/) | Tie each claim to the passage that supports it |
| 16 | [still-sounds-like-me](skills/still-sounds-like-me/) | Edit the writing without erasing the writer |
| 17 | [numbers-dont-lie](skills/numbers-dont-lie/) | Recompute totals and expose denominator mistakes |
| 18 | [dont-redesign-my-brand](skills/dont-redesign-my-brand/) | Protect brand decisions while improving the layout |
| 19 | [lost-in-translation](skills/lost-in-translation/) | Keep commitments, tone and local meaning intact |
| 20 | [nobody-agreed-to-that](skills/nobody-agreed-to-that/) | Separate actual decisions from meeting chatter |
| 21 | [keep-the-format](skills/keep-the-format/) | Preserve document structure during content edits |
| 22 | [real-people-use-this](skills/real-people-use-this/) | Exercise a real flow under constrained conditions |
| 23 | [fake-data-detector](skills/fake-data-detector/) | Find where demo values leak into real screens |
| 24 | [thats-outdated](skills/thats-outdated/) | Check whether a claim still applies today |
| 25 | [pick-a-source](skills/pick-a-source/) | Resolve conflicting facts with a source trail |
| 26 | [which-final](skills/which-final/) | Recover conflicting edits across file versions |
| 27 | [dont-eat-my-data](skills/dont-eat-my-data/) | Account for every row through a transformation |
| 28 | [can-we-undo-that](skills/can-we-undo-that/) | Rehearse recovery before changing many things |
| 29 | [not-my-decision](skills/not-my-decision/) | Keep consequential choices with the right person |
| 30 | [does-this-skill-even-work](skills/does-this-skill-even-work/) | Compare matched runs and report what actually changed |

## What should I try first?

- **Editing an app** — Day 1 protects behavior. Day 5 limits the diff. Day 13 checks whether a supposedly fixed test still detects failure.
- **Writing a paper** — Day 15 checks whether a passage supports a claim. Day 17 checks the math. Day 25 handles conflicting records.
- **Working with clients** — Day 18 keeps brand decisions intact. Day 20 separates proposals from commitments. Day 26 helps merge divergent drafts.
- **Moving data** — Day 2 maps vendor dependencies. Day 27 reconciles rows. Day 28 plans recovery.

## Help test the series

```sh
node tools/trial.mjs 01 main
npm test
```

The first command creates two prompt files and a private review sheet. The second checks the repository, installer, scoring logic and the demo's simulated navigation behavior. Neither command calls an AI model. [Run the browser demo or score a comparison](evals/README.md).

These skills are experimental instructions. They cannot enforce permissions, guarantee outcomes or replace verification. There is no published win rate. Examples are illustrative. Share a minimal, redacted failure using the issue template or [contribute a test](CONTRIBUTING.md).

[Agent Skills format](https://agentskills.io/specification) · [Machine-readable catalog](catalog.json) · [MIT license](LICENSE)
