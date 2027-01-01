---
name: unvendor
description: "Audit vendor lock-in, portability and exit costs before switching an API, database, storage, auth or hosting provider."
---

# Map what it takes to leave a provider

1. Set the boundary and destination, if known. Default to a read-only assessment. Find imports, config key names, schema extensions, webhooks, scheduled jobs, infrastructure definitions, callbacks and export tools. Keep credentials and customer records out of reports.

2. Follow one read, write and failure path per affected capability. Record file or supplied evidence, vendor behavior, consumers, coupling and confidence. Separate SDK syntax from semantics such as identity mapping, row permissions, object URLs, rate limits and retry guarantees.

3. Map each dependency to native equivalent, adapter, redesign or unknown. Verify versions and export limitations from available evidence. Test equivalent behavior with synthetic records in isolation when authorized. Flag unsupported mappings and uncertain costs explicitly.

4. Plan a reversible sequence. Specify snapshot consistency, ID mapping, dependency order, incremental changes, idempotent imports, read comparison, cutover gate and rollback window. Account for writes after cutover. Avoid two unsynchronized writers.

5. Validate counts, key sets, relationships, sampled content, object integrity and role-specific allow/deny behavior. Define stop criteria and a restore rehearsal. Leave deletion, live traffic and provisioning outside an audit.

## Local check

Run `python scripts/check.py "." --reports exit-audit` with the script path resolved relative to this skill. Use Python 3.10+ from the working project. Scan source, manifests, SQL and deployment files for known providers. Follow file and line references before confirming coupling. Use --vendor NAME for a custom literal. Omit --reports unless file output is requested. The optional directory must be new. Results are candidate references. The four generated Markdown files are evidence-backed planning drafts. Verify identity, storage, permissions, data compatibility and rollback with the owner. The scan excludes environment files, symlinks, common build/dependency folders and files over 2 MB. Exit 1 means review the findings. Exit 2 means the check was incomplete. If the runtime or inputs are unavailable, use the manual workflow and label gaps.

## Deliver

For an exit audit use these four separate headings, in order, even in a short chat answer. Keep each section brief under a word limit. For a file deliverable use the headings as filenames. If the user requests a narrower scope or another format, follow that request.

- VENDOR_AUDIT.md — evidence and coupling
- MIGRATION_PLAN.md — phases and gates
- DATA_PORTABILITY.md — export, transforms and reconciliation
- ROLLBACK_PLAN.md — triggers, recovery and verification

## Boundary

A provider name cannot establish feature parity, export rights, downtime or pricing. Production migration needs separate authorization and environment-specific testing.
