# LEADS-020 — Qualify and score evidence-backed opportunities

- Milestone: M4
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-014](LEADS-014-audit-journey.md), [LEADS-017](LEADS-017-bounded-harness.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/qualification/, src/vsph_leads/knowledge/, knowledge/, src/vsph_leads/workflows/qualification*, src/vsph_leads/storage/, src/vsph_leads/api/, tests/qualification/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Version service mapping and deterministic gates; keep website health, commercial fit and confidence separate.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [03_PRD](../03_PRD.md), [10_DATA](../10_DATA.md), [11_EVALUATION](../11_EVALUATION.md), [14_DECISIONS](../14_DECISIONS.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Unsupported evidence cannot qualify.
- [ ] unknown intent visible.
- [ ] transparent rubric/version.
- [ ] thresholds approved or synthetic only.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
