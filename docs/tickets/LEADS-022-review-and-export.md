# LEADS-022 — Review and export qualified opportunities

- Milestone: M4
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-018](LEADS-018-durable-worker.md), [LEADS-020](LEADS-020-qualification-rules.md), [LEADS-021](LEADS-021-contact-research.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/workflows/review*, src/vsph_leads/workflows/exports*, src/vsph_leads/storage/, src/vsph_leads/api/, src/vsph_leads/cli.py, tests/review/, tests/exports/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Integrate contacts, persist human approve/reject/defer and export CSV/JSON with evidence.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [02_MVP](../02_MVP.md), [10_DATA](../10_DATA.md), [12_SECURITY](../12_SECURITY.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Review survives restart.
- [ ] export matches filter.
- [ ] CSV injection guarded.
- [ ] unreviewed distinct from approved.
- [ ] no outreach.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
