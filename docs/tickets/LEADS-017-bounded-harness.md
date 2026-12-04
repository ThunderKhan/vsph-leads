# LEADS-017 — Run typed bounded investigation

- Milestone: M3
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-014](LEADS-014-audit-journey.md), [LEADS-015](LEADS-015-provider-preflight.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/harness/, src/vsph_leads/research/, tests/harness/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Execute validated tool calls with deterministic policy, budgets and evidence-linked structured output.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [09_HARNESS](../09_HARNESS.md), [04_TRD](../04_TRD.md), [12_SECURITY](../12_SECURITY.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Unknown tool, invalid parameter and injected instructions cannot override policy.
- [ ] limits terminate.
- [ ] evidence IDs validated.
- [ ] inconclusive explicit.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
