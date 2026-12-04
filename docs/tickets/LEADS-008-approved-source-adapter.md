# LEADS-008 — Discover from one approved source

- Milestone: M1
- Status: DRAFT
- Proposed lane: B — colleague (login pending)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-006](LEADS-006-feasibility-gate.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/discovery/, tests/discovery/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Implement source adapter with independently testable normalized results and quota/policy failures; use standalone fixtures against the reviewed 006 contract until 007; if a new shared dependency or incompatible interface is necessary, pause and ask A to land it before proceeding.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [07_DISCOVERY](../07_DISCOVERY.md), [12_SECURITY](../12_SECURITY.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Results include source, timestamp and status.
- [ ] blocked/quota errors explicit.
- [ ] approved source or blocker recorded.
- [ ] Conform to the integrated 007 contract before 010; no temporary duplicate production interface.
- [ ] no shared manifest edits.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
