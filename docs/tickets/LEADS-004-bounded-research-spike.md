# LEADS-004 — Bounded model/tool experiment

- Milestone: M0
- Status: DRAFT
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending
- Blocked by: None
- Branch/base: Not assigned
- Proposed writable scope: spikes/m0/runtime/
- Shared contract version: Confirm at claim; A is single writer. Exact paths reserved at claim, not assumed to exist.

## Objective / scope
Build isolated CLI using mock OpenAI/Ollama responses, fake search/fetch/evidence tools and bounded loop. Consume the M0 fixture-only interchange in [ownership](OWNERSHIP.md); implement with your own synthetic fixture, not B's live module. Produce run instructions, structured assessment and test evidence within the reserved directory.

## Required reading
[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [ownership](OWNERSHIP.md); [09_HARNESS](../09_HARNESS.md), [04_TRD](../04_TRD.md), [11_EVALUATION](../11_EVALUATION.md). Read dependencies and relevant installed skills.

## Non-goals
No adjacent ticket implementation, unrelated refactor, shared file edit by B, unauthorized live/paid calls, outreach, deployment or real prospect data in Git. Spikes stay isolated; no production work before M0 gate. If required interface missing, coordinate instead of duplicating or editing another lane.

## Acceptance criteria
- [ ] Valid evidence-linked terminal result matching the fixture candidate and existing evidence IDs; unknown or cross-candidate reference rejected.
- [ ] Standalone run and tests require no B files or root dependency changes.
- [ ] invalid actions and exhausted budget stop.
- [ ] interrupted checkpoint resumes without duplicate local evidence.
- [ ] record actual provider preflight only if authorized.
- [ ] Relevant red/green and regression checks with exact evidence.
- [ ] Independent human review verifies behavior, write scope and security/failure paths.

## Verification and rollback
Use synthetic fixtures, public seams and actual manifests; record commands, expected/actual results, revision and environment. Negative and unknown states required. Revert scoped commit if necessary; storage changes require migration rollback/backup plan. Missing hardware or permission is BLOCKED/NOT RUN, not pass.

## Evidence / handoff
- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: Obtain scope approval, verify dependencies, reserve exact paths and shared claim.
