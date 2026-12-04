# LEADS-001 — Persist a manual company seed in a minimal local workspace

- Status: CANCELLED
- Owner: Unassigned
- Reviewer: Unassigned
- Approval: Withdrawn 2026-12-04
- Feature/spec: [MVP](../02_MVP.md), [PRD](../03_PRD.md) PR-01–03, PR-11, [data](../10_DATA.md)
- Blocked by: None; scope approval still required
- Coordination (non-blocking): Agree initial storage/API shape with teammate; coordinator owns shared contract.
- Branch/base revision: Not assigned
- Risk: Standard

## Objective
Demonstrate an operator can enter a synthetic business seed and retrieve it after restart.

## Required reading
[AGENTS.md](../../AGENTS.md), [ENGINEERING.md](../../ENGINEERING.md), [STATE.md](../../STATE.md), linked specs and actual contracts. Select relevant skills only when available.

## Scope / vertical slice
Narrow local startup and one create/read path using shared domain validation, SQLite and a minimal CLI or approved browser/API seam. Establish explicit identity and error contracts. Foundation is limited to this observable behavior.

## Out of scope
No broad UI, live search, agent runtime, real contact data, provider inference or scheduler.

## Acceptance criteria
- [ ] Valid synthetic seed persists and is retrieved after restart.
- [ ] Invalid/missing identity input rejected clearly; repeated equivalent seed does not create unintended duplicate.
- [ ] Only the required local interface and storage contract are added; relevant automated checks recorded.

## Verification plan
Use isolated temporary DB and synthetic seed; test create/read, invalid input, duplicate and restart; scoped diff and rollback by revert/fixture removal. Actual commands, test seams and scope await approval; no live prospect or paid API calls without authorization.

## Evidence and review
- Baseline/implementation revision: Not recorded
- Checks: NOT RUN
- Acceptance evidence: Pending
- Skills actually read: None recorded
- Independent human review: Pending
- PR/integration evidence: Pending

## Handoff
- Remaining work/blockers: Scope and dependency approval.
- Next authorized action: Review proposed slice; do not implement.
- Updated: 2026-12-04


## Supersession
Retired from active backlog at owner request. ID not reused. See [new tracker](README.md).
