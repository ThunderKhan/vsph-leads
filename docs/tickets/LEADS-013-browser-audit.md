# LEADS-013 — Audit public pages on mobile and desktop

- Milestone: M2
- Status: DRAFT
- Proposed lane: B — colleague (login pending)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-011](LEADS-011-http-screening.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/audit/browser/, tests/audit/browser/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Bound browser navigation, viewport checks and evidence capture; optional lab/accessibility checks.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [08_WEBSITE_AUDIT](../08_WEBSITE_AUDIT.md), [12_SECURITY](../12_SECURITY.md), [13_OPERATIONS](../13_OPERATIONS.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Detect fixture overflow and broken sampled links.
- [ ] blocked/unavailable distinct.
- [ ] subresource egress guarded.
- [ ] resources released on timeout.
- [ ] optional checks honestly not-tested.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
