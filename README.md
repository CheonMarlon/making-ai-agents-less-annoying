# Making AI Agents Less Annoying

I asked for rounder buttons. Where did my keyboard shortcuts go?

I’m building one open-source skill a day for 30 days. Each one tackles a specific habit that makes working with AI agents frustrating. I want to know which ones help on real projects and which ones just give the agent more instructions to ignore.

**2 of 30 released** · [Try Day 01](skills/dont-break-my-shit/) · [Report a result](https://github.com/CheonMarlon/making-ai-agents-less-annoying/issues/new)

## Released skills

| Day | Skill | What it does |
| --- | --- | --- |
| 01 | [`dont-break-my-shit`](skills/dont-break-my-shit/) | Checks what already works before an edit, then repeats those checks afterward. |
| 02 | [`unvendor`](skills/unvendor/) | Map what it takes to leave a provider |

## Getting started

Open a skill in the table for its setup, examples and limits. Use the day number in the installer below. The installer uses Node.js 20+. Some checks use Python 3.10+ or optional browser tools.

## Day 01 · Fix one thing without breaking five others

Say you ask an agent to restyle a navbar. The new design looks good and the build passes. Then you try it on your phone and the menu won’t close.

The agent records what works before it starts editing. A local checker reruns your tests and compares the results. For Node’s built-in test runner, the report flags previously passing tests that disappear, get skipped or start failing.

### See it catch two bugs

Run this from the repository root with Node.js 20 or newer. No npm install or API key required.

```cmd
node skills/dont-break-my-shit/tests/demo.mjs
```

The demo runs five checks on a temporary copy of a navbar state model. Then it breaks guest visibility and the Escape key. Look for these two lines.

```text
REGRESSION     menu.test.mjs / Guest cannot see Billing (pass -> fail)
REGRESSION     menu.test.mjs / Escape closes the menu and restores focus (pass -> fail)
```

The demo repairs the copy and checks all five behaviors against the original baseline. It leaves your project untouched.

### Use it in a project

Replace the last path with your existing project folder and choose `opencode`, `codex` or `claude`.

```cmd
node tools/install.mjs 01 --client opencode --project "../my-project"
```

The installer copies the instructions and checker into that project. It refuses to overwrite an existing skill. [Manual installation, examples and test commands](skills/dont-break-my-shit/README.md)

Start a fresh session in that project and ask for a change.

> Use dont-break-my-shit to restyle the navbar as compact pills. Show me what you checked before and after.

Individual test comparisons work with Node’s built-in test runner. For other tools the checker compares exit status or optional exact output. A clean report only covers what you tested.

**Just want to try the instructions?** Paste [SKILL.md](skills/dont-break-my-shit/SKILL.md) into a fresh chat and try one of the [sample prompts](skills/dont-break-my-shit/tests/cases.json). The scripts run locally when installed.

## Help me test it

Try the same task in two fresh sessions, starting from identical copies of your project. Use the same model and prompt, with the skill enabled in only one session.

[Open an issue](https://github.com/CheonMarlon/making-ai-agents-less-annoying/issues/new) and tell me which agent and model you used, what you asked it to do, and what happened in each run. If it missed a regression or took twice as long to do the same thing, I want to hear about that too. Remove secrets and private details before posting.

[MIT license](LICENSE)
