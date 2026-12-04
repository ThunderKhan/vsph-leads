# LEADS-026 — Run complete campaign from CLI/API

- Milestone: M5
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-010](LEADS-010-discovery-journey.md), [LEADS-014](LEADS-014-audit-journey.md), [LEADS-018](LEADS-018-durable-worker.md), [LEADS-020](LEADS-020-qualification-rules.md), [LEADS-022](LEADS-022-review-and-export.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/workflows/campaigns/, src/vsph_leads/api/, src/vsph_leads/cli.py, src/vsph_leads/storage/, tests/workflows/campaigns/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Compose discovery, audit, harness, qualification and contact research with immutable run settings and explicit termination; publish campaign/source, overview and knowledge API seams.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [02_MVP](../02_MVP.md), [04_TRD](../04_TRD.md), [05_architecture](../05_architecture.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Synthetic multi-candidate run completes with unique sourced results.
- [ ] quota/cancel/target partials honest.
- [ ] CLI/API same engine.
- [ ] API fixtures for UI.
- [ ] no live CI calls.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
