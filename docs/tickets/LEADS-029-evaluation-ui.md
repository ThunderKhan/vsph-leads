# LEADS-029 — Inspect evaluation and verify complete browser journey

- Milestone: M6
- Status: DRAFT
- Proposed lane: B — colleague (login pending)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-028](LEADS-028-evaluation-recovery.md), [LEADS-027](LEADS-027-overview-knowledge.md), [LEADS-025](LEADS-025-opportunity-contact-workspace.md), [LEADS-024](LEADS-024-campaign-source-workspace.md), [LEADS-023](LEADS-023-business-audit-workspace.md), [LEADS-019](LEADS-019-run-monitor.md), [LEADS-016](LEADS-016-provider-settings.md)
- Branch/base: Not assigned
- Proposed writable scope: frontend/src/features/evaluations/, frontend/tests/e2e/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Display evaluation comparison and run fixture-backed browser campaign-to-export journey.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [06_design](../06_design.md), [11_EVALUATION](../11_EVALUATION.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Synthetic/live distinguished.
- [ ] sample sizes and metrics shown.
- [ ] browser E2E, error and keyboard paths tested.
- [ ] UX gaps reported.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
