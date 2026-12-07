# LEADS-004 — Bounded model/tool experiment

- Milestone: M0
- Status: IN_PROGRESS (shared reservation effective only when this governance change is integrated into canonical main; implementation not started)
- Proposed lane: A — coordinator (@ThunderKhan)
- Owner: @ThunderKhan
- Reviewer: Pending nomination of distinct human before requesting review
- Approval: Coordinator's explicit request to implement LEADS-004 and subsequent authorization to streamline the claim process, 2026-12-07; recorded through this governance/claim change.
- Blocked by: None
- Branch: `leads/LEADS-004-bounded-research-spike` (reserved name; not created by this change)
- Base rule: latest canonical main containing the effective claim, after conflict checks; record actual base SHA before substantive edits (not yet selected).
- Exclusive writable scope: `spikes/m0/runtime/**` and `docs/tickets/LEADS-004-bounded-research-spike.md` only
- Shared contract: M0 fixture-only interchange v1 in OWNERSHIP.md (read-only during this ticket). A is single writer for the reserved paths.
- Claim evidence: this metadata change on canonical main once merged; before then, no implementation authority from the reservation. Open PR #3 for LEADS-032 inspected at upstream baseline `ed8b83d2b344cb4426ef622733d7bcc4300e2fc8`; all 12 returned changed paths belong to discovery and its own ticket. Recheck at branch start; local tree not inspected.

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
- Next authorized action: Once the claim change is integrated, sync canonical main, verify claim, ownership, dependencies, local state, active paths and record actual branch/base; implement this ticket in the reserved scope. No duplicate scope-approval or claim PR is required. Nominate a distinct reviewer before requesting review. No implementation, test, merge or acceptance evidence yet.
