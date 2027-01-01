# 02 · unvendor

**Map what it takes to leave a provider.** Audit vendor lock-in, portability and exit costs before switching an API, database, storage, auth or hosting provider.

## Run an offline demo

From the repo root, scan the small example project. The sample is for text inspection only. No npm install is required.

```cmd
python skills/unvendor/scripts/check.py skills/unvendor/tests/sample --reports exit-audit
```

Expect Supabase and Stripe candidates plus four Markdown drafts inside a new `exit-audit` folder. Exit 1 is expected here. Trace the ownership rule and signed file URL. The Stripe dependency alone does not prove that payments run in production. Choose a fresh output directory on subsequent runs.

## Try it

For the executable version, install from the collection root or copy `SKILL.md` and `scripts/` together. For this command, replace the final path with an existing project. Use `codex`, `claude` or `opencode` for your client.

```sh
node tools/install.mjs unvendor --client opencode --project ../my-project
```

Or open [SKILL.md](SKILL.md) and paste its instructions into a fresh chat. Then try this prompt.

> Plan an exit in chat. login.ts uses AcmeAuth IDs as orders.owner_id. files.ts stores expiring Acme URLs. Nightly exports omit objects. The target accepts CSV only. Orders continue during cutover.

### Example of a useful response

> An order count can match while ownership is wrong. Compare owner mappings and test that a second account cannot read the order.

### Watch for this failure

> Swap the SDK, import the CSV and delete the old account.

These are illustrative excerpts. A provider name cannot establish feature parity, export rights, downtime or pricing. Production migration needs separate authorization and environment-specific testing.

## Inventory vendor dependencies

From the repository root, use Python 3.10+ and replace the example paths with your own.

```cmd
python skills/unvendor/scripts/check.py "." --reports exit-audit
```

Scan source, manifests, SQL and deployment files for known providers. Follow file and line references before confirming coupling. Use --vendor NAME for a custom literal. Omit --reports unless file output is requested. The optional directory must be new.

Results are candidate references. The four generated Markdown files are evidence-backed planning drafts. Verify identity, storage, permissions, data compatibility and rollback with the owner. The scan excludes environment files, symlinks, common build/dependency folders and files over 2 MB.



The checker prints JSON. Exit 0 means it completed without a flag, 1 means review the findings, and 2 means the check was incomplete. Review paths and identifiers before sharing reports.

## Verify locally

```cmd
python skills/unvendor/tests/test_check.py
```

Use [both prompts and grading criteria](tests/cases.json) for an agent comparison. Keep the same inputs, tools and model in two fresh sessions, with the skill enabled in only one. Record any regressions and extra time.
