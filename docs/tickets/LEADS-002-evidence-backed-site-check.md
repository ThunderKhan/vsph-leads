# LEADS-002 — Audit a seeded public-page fixture and inspect evidence

- Status: CANCELLED
- Owner: Unassigned
- Reviewer: Unassigned
- Approval: Withdrawn 2026-12-04
- Feature/spec: [Audit](../08_WEBSITE_AUDIT.md) A-01, A-04, A-07, [PRD](../03_PRD.md) PR-04–05, PR-09, [security](../12_SECURITY.md)
- Blocked by: LEADS-001 — integrated seed/identity and persistence contract
- Coordination (non-blocking): Potential parallel with LEADS-003 only after shared contracts agreed; coordinate storage migrations.
- Branch/base revision: Not assigned
- Risk: Standard

## Objective
An operator can request a narrow non-invasive check against a controlled synthetic website and inspect its timestamped findings.

## Required reading
[AGENTS.md](../../AGENTS.md), [ENGINEERING.md](../../ENGINEERING.md), [STATE.md](../../STATE.md), linked specs and actual contracts. Select relevant skills only when available.

## Scope / vertical slice
One bounded fetch/audit path from approved seed through normalized finding, evidence persistence and operator inspection. Tests use an injected controlled transport or isolated test fixture with explicit test-only network policy; production public-only restrictions remain intact.

## Out of scope
No full Lighthouse suite, real prospect crawling, visual model, contact discovery or scoring.

## Acceptance criteria
- [ ] A controlled fixture yields expected check statuses and evidence references.
- [ ] Blocked/unavailable result does not become fabricated website failure; disallowed production private-network destination denied.
- [ ] Evidence survives restart and links to correct seed/site and observed timestamp.

## Verification plan
Public audit seam with deterministic fixture responses; test success, blocked/error and policy denial; verify artifact references and bounded resource behavior. Rollback scoped revert. Actual commands, test seams and scope await approval; no live prospect or paid API calls without authorization.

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
