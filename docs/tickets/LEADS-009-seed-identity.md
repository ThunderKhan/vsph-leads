# LEADS-009 — Persist and resolve seed identities

- Milestone: M1
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-007](LEADS-007-walking-skeleton.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/identity/, src/vsph_leads/storage/, src/vsph_leads/workflows/seeds*, src/vsph_leads/api/, src/vsph_leads/cli.py, tests/identity/, tests/storage/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Import manual/CSV seeds through CLI/API; normalize identity, deduplicate and retain provenance.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [07_DISCOVERY](../07_DISCOVERY.md), [10_DATA](../10_DATA.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Repeated import idempotent.
- [ ] shared domain/similar name not blindly merged.
- [ ] unknown site preserved.
- [ ] restart retains records.
- [ ] invalid CSV errors visible.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
