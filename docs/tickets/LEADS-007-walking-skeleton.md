# LEADS-007 — Local walking skeleton and shared contracts

- Milestone: M1
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-006](LEADS-006-feasibility-gate.md)
- Branch/base: Not assigned
- Proposed writable scope: pyproject.toml, lockfiles, src/vsph_leads/contracts/, src/vsph_leads/storage/, src/vsph_leads/api/, src/vsph_leads/cli.py, frontend/ root scaffold, .github/workflows/, config/, tests/contracts/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Approve stack and build minimal local seed round trip through CLI/API; establish versioned schemas, fixtures, feature registration and CI using the reviewed 006 source-adapter contract. Coordinate changes to that contract before B edits the adapter.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [04_TRD](../04_TRD.md), [05_architecture](../05_architecture.md), [10_DATA](../10_DATA.md), [13_OPERATIONS](../13_OPERATIONS.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Clean init/restart retains seed.
- [ ] invalid input rejected.
- [ ] frontend shell opens.
- [ ] tests run.
- [ ] publish model/tool/result and API contracts.
- [ ] agree extension points and single migration owner.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
