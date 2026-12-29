# Help make a skill harder to fool

Start with a failure you can reproduce. A tiny example that exposes a real mistake is especially useful.

1. Choose the closest existing skill. Describe the failure and the user-visible consequence.
2. Add a minimal anonymized scenario, explicit checks and an edge case that should prevent overcorrection. Keep grading criteria out of the installed instructions and default prompt.
3. Revise the relevant workflow. Keep it usable by itself. Specify the evidence needed, what to do when it is unavailable and what the skill should leave alone.
4. Update the corresponding README and UI metadata. For changes to scope or naming, update the root index and catalog too. Keep the series at 30 unless a change to the lineup has been discussed.
5. Run `npm test` with Node.js 20 or newer. Compare matched runs using the [evaluation guide](evals/README.md). Report any checks you could not run.

Use the [Agent Skills specification](https://agentskills.io/specification). Preserve the simple two-field frontmatter convention and avoid adding runtime dependencies. Contributions should be compatible with the [MIT license](LICENSE).

Do not include credentials, private repositories, identifiable transcripts or customer data. For sensitive reports, use a private reporting channel if available. Never paste a live secret into an issue.
