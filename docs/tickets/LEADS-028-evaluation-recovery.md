# LEADS-028 — Benchmark baseline versus agent and verify recovery

- Milestone: M6
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-026](LEADS-026-campaign-end-to-end.md)
- Branch/base: Not assigned
- Proposed writable scope: evals/, src/vsph_leads/api/, tests/evaluation/, tests/security/, tests/recovery/, docs/tickets/results/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Run labeled fixtures, recovery/security cases and explicitly authorized pilot; publish versioned evaluation artifact/API seam.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [11_EVALUATION](../11_EVALUATION.md), [12_SECURITY](../12_SECURITY.md), [13_OPERATIONS](../13_OPERATIONS.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Report denominators, evidence, false positives, unknown handling, resource use and limits.
- [ ] Versioned evaluation read API and synthetic fixture response are available for 029; unavailable metrics distinguish NOT RUN from zero.
- [ ] thresholds require approval.
- [ ] failures/NOT RUN explicit.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
