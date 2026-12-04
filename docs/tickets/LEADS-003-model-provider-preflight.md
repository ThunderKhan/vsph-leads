# LEADS-003 — Configure and preflight an explicit model provider

- Status: CANCELLED
- Owner: Unassigned
- Reviewer: Unassigned
- Approval: Withdrawn 2026-12-04
- Feature/spec: [Harness](../09_HARNESS.md), [PRD](../03_PRD.md) PR-15–16, [security](../12_SECURITY.md)
- Blocked by: LEADS-001 — integrated local interface/lifecycle and configuration contract
- Coordination (non-blocking): Potential parallel with LEADS-002 after shared API/config contract agreement; no overlapping migrations without coordinator.
- Branch/base revision: Not assigned
- Risk: Standard

## Objective
Operator can select OpenAI BYOK or local Ollama and see honest connection/capability status without starting research.

## Required reading
[AGENTS.md](../../AGENTS.md), [ENGINEERING.md](../../ENGINEERING.md), [STATE.md](../../STATE.md), linked specs and actual contracts. Select relevant skills only when available.

## Scope / vertical slice
Minimal provider configuration through approved local API/CLI/UI seam, normalized adapter and model listing/health with mocked providers, secret-reference handling. Verify local endpoint versus cloud selection. Any credentialed live smoke test is separate opt-in.

## Out of scope
No agent execution loop, hybrid routing, paid inference by default, model downloads or additional providers.

## Acceptance criteria
- [ ] Mocked OpenAI and Ollama preflight distinguish success, invalid credential, missing local model and unsupported capability.
- [ ] Secrets are not returned, persisted in DB or printed; selected provider remains explicit; no silent fallback.
- [ ] No inference starts merely from viewing settings; failure is actionable.

## Verification plan
Mock provider boundaries, isolated credential-store test double and local configuration tests; negative tests for key exposure and unauthorized remote fallback. Live connection test only with explicit authorization. Actual commands, test seams and scope await approval; no live prospect or paid API calls without authorization.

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
