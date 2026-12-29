# Making AI Agents Less Annoying

I asked for rounder buttons. Where did my keyboard shortcuts go?

I’m building one open-source skill a day for 30 days. Each one tackles a specific habit that makes working with AI agents frustrating. I want to know which ones help on real projects and which ones just give the agent more instructions to ignore.

**1 of 30 released** · [Try Day 01](skills/dont-break-my-shit/SKILL.md) · [Report a result](https://github.com/CheonMarlon/making-ai-agents-less-annoying/issues/new)

## Released skills

| Day | Skill | What it does |
| --- | --- | --- |
| 01 | [`dont-break-my-shit`](skills/dont-break-my-shit/SKILL.md) | Checks what already works before an edit, then repeats those checks afterward. |

## Day 01 · Fix one thing without breaking five others

Say you ask an agent to restyle a navbar. The new design looks good and the build passes. Then you try it on your phone and the menu won’t close.

`dont-break-my-shit` asks the agent to check the behaviors most likely to break, make the requested change, and tell you what survived. If the agent can’t run a check, it should say so.

### Try it without installing anything

Open [SKILL.md](skills/dont-break-my-shit/SKILL.md) and paste the instructions below the metadata into a fresh chat. Then try this prompt.

> Redesign a navbar as compact pills. It hides Billing for guests, opens with Alt+M, closes with Escape, returns focus to the menu button, and collapses below 600px. Give me a change and verification plan only.

Look for checks **before and after** the edit. Does the agent test both sides of the breakpoint at 599px and 600px? Does it check where focus goes after Escape? Does it distinguish planned checks from tests it actually ran?

[See both test cases and their scoring criteria](skills/dont-break-my-shit/tests/cases.json)

### Use it in a project

Copy [SKILL.md](skills/dont-break-my-shit/SKILL.md) into the folder for your agent, relative to the root of the project you want to edit. Create the folder if needed.

| Agent | Destination folder |
| --- | --- |
| OpenCode | `.opencode/skills/dont-break-my-shit/` |
| Codex | `.agents/skills/dont-break-my-shit/` |
| Claude Code | `.claude/skills/dont-break-my-shit/` |

Start a fresh session in that project and ask for a change.

> Use dont-break-my-shit to restyle the navbar as compact pills. Show me what you checked before and after.

## Help me test it

Try the same task in two fresh sessions, starting from identical copies of your project. Use the same model and prompt, with the skill enabled in only one session.

[Open an issue](https://github.com/CheonMarlon/making-ai-agents-less-annoying/issues/new) and tell me which agent and model you used, what you asked it to do, and what happened in each run. If it missed a regression or took twice as long to do the same thing, I want to hear about that too. Remove secrets and private details before posting.

[MIT license](LICENSE)
