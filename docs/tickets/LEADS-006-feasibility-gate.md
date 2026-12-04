# LEADS-006 — Integrate and evaluate feasibility

- Milestone: M0
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-004](LEADS-004-bounded-research-spike.md), [LEADS-032](LEADS-032-business-discovery-probe.md), [LEADS-033](LEADS-033-website-audit-probe.md), [LEADS-034](LEADS-034-contact-research-probe.md)
- Branch/base: Not assigned
- Proposed writable scope: spikes/m0/integration/, docs/tickets/results/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Join the four independent probes through small JSON fixtures and compare deterministic versus model investigation. Use the discovery and contact fixtures as supplemental evidence; map synthetic identities explicitly and reject mismatches. No changes to any producer directory; adapt the interchange inside integration only.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [02_MVP](../02_MVP.md), [11_EVALUATION](../11_EVALUATION.md), [14_DECISIONS](../14_DECISIONS.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] One reproducible report with evidence and stop reason; all three independent colleague outputs evaluated with the runtime output and mismatched identities rejected.
- [ ] interrupted run recovered.
- [ ] record latency, RAM, cost, source access or NOT RUN.
- [ ] jointly review and record versioned source-adapter contract, dependency constraints and synthetic fixture examples for 007/008; unresolved contract means serialize 007 first.
- [ ] human go/no-go before production.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
