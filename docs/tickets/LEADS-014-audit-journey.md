# LEADS-014 — Audit resolved company and inspect history

- Milestone: M2
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-011](LEADS-011-http-screening.md), [LEADS-012](LEADS-012-evidence-persistence.md), [LEADS-013](LEADS-013-browser-audit.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/workflows/audit*, src/vsph_leads/storage/, src/vsph_leads/api/, src/vsph_leads/cli.py, tests/workflows/audit/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Integrate screening and selective browser audit into persistent company history via CLI/API.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [02_MVP](../02_MVP.md), [08_WEBSITE_AUDIT](../08_WEBSITE_AUDIT.md), [10_DATA](../10_DATA.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Resolved fixture gives evidence and coverage.
- [ ] unknown site not called missing.
- [ ] repeat preserves history.
- [ ] failure retains partial findings.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
