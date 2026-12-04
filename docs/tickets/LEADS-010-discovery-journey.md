# LEADS-010 — Discover and persist candidate businesses

- Milestone: M1
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-008](LEADS-008-approved-source-adapter.md), [LEADS-009](LEADS-009-seed-identity.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/workflows/discovery*, src/vsph_leads/api/, src/vsph_leads/cli.py, src/vsph_leads/storage/, tests/workflows/discovery/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Wire source adapter to identity and persistence with API/CLI access.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [02_MVP](../02_MVP.md), [07_DISCOVERY](../07_DISCOVERY.md), [10_DATA](../10_DATA.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Fixture yields unique candidates.
- [ ] quota/failure and duplicates visible.
- [ ] no invented target count.
- [ ] CLI/API use same service.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
