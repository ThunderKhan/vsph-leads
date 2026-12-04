# LEADS-015 — Select and validate inference provider

- Milestone: M3
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: [LEADS-007](LEADS-007-walking-skeleton.md)
- Branch/base: Not assigned
- Proposed writable scope: src/vsph_leads/providers/, src/vsph_leads/api/, src/vsph_leads/cli.py, config/, tests/providers/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Implement OpenAI BYOK and local Ollama listing, capability and health tests, explicit selection and secret storage.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [04_TRD](../04_TRD.md), [09_HARNESS](../09_HARNESS.md), [12_SECURITY](../12_SECURITY.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Mocks cover both.
- [ ] missing credentials/unsupported model clear.
- [ ] no fallback.
- [ ] secrets absent from logs and DB.
- [ ] actual hardware/API results separate.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
