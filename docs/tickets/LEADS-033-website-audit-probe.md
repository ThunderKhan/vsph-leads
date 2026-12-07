# LEADS-033 — Independent website audit feasibility

- Milestone: M0
- Status: IN_PROGRESS (reservation effective only upon integration of this claim into canonical main)
- Lane: A — reassigned from proposed Lane B by coordinator
- Owner: @ThunderKhan
- Reviewer: Pending nomination of a distinct human; required before review/integration
- Approval: Coordinator @ThunderKhan explicitly authorized reassignment, existing ticket scope and implementation on 2026-12-07; combined approval/reservation effective in canonical main.
- Blocked by: None
- Branch/base: `leads/LEADS-033-website-audit-probe`; base rule: synchronized canonical main containing this effective shared claim, exact SHA to be recorded before code edits.
- Risk: High
- Exclusive writable scope: `spikes/m0/website/**` and this ticket file only
- Shared contract: read-only M0 fixture-only interchange v1 in [OWNERSHIP.md](OWNERSHIP.md); no changes to shared contracts.
- Suggested branch: `leads/LEADS-033-website-audit-probe`

## Objective / independently verifiable outcome

Build standalone deterministic HTTP/HTML screening for one explicitly supplied synthetic URL. Produce the existing M0 audit JSON fixture contract with timestamped observations and limitations. Use local fixture HTML and injected network responses; optionally measure browser checks only with isolated test policy and resource limits. No need for LEADS-032 output.

## Required reading

[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [tracker](README.md), [ownership](OWNERSHIP.md); [Website audit](../08_WEBSITE_AUDIT.md) A-01–A-07 and A-10; [Security](../12_SECURITY.md); [Evaluation](../11_EVALUATION.md). Read relevant installed skill entrypoints. No dependency on another M0 implementation.

## Non-goals and exclusive write scope

No business search, contact extraction, model calls, qualification scoring, production database or production crawler. No form submission, intrusive checks, unsafe network access or root dependency changes.

Create all implementation, local manifests (if needed), fixtures, tests, README and synthetic outputs inside the assigned directory. Do not write to `spikes/m0/runtime/`, sibling spike directories, root manifests, lockfiles, CI, shared configuration, production modules, STATE or tracker. Use your own isolated environment and explicit commands; generated caches and private files stay outside Git. Read other paths only for context. If shared edits are necessary, stop and obtain a separate serialized change. Do not import another spike or require it for tests. Verify changed paths against your branch base before review.

## Acceptance criteria

- [ ] Controlled healthy and broken-link fixtures produce correct A-01/A-04/A-07/A-10 statuses and evidence IDs; other checks explicitly not_run when unavailable.
- [ ] Blocked/rate-limited or unavailable pages remain distinct from measured defects; bounded redirects/time/bytes and private IPv4/IPv6 destination denial tested using controlled transport. No live crawling merely to pass tests.
- [ ] Output conforms to pre-existing audit fixture contract used by 004; include captured_at UTC, source_url, excerpt/measurement, check_id, status, limitations. Record tool version, latency/resource observations and optional browser checks NOT RUN if unavailable.
- [ ] Standalone fixture run and tests pass on a clean checkout without any other M0 implementation; exact commands and environment recorded.
- [ ] Scoped diff contains only reserved directory and this ticket. Independent human reviewer confirms behavior, safety, evidence and write scope.

## Verification and rollback

Run independently on synthetic URL/HTML fixtures, denied network/redirect, timeout, oversized and malformed page cases. Record exact commands and output; provide one audit JSON fixture consumable later by 006. Revert the scoped commit if necessary; no migration, credential or shared state effects. An unavailable service or permission is BLOCKED/NOT RUN, not a pass. No real prospect data or secrets in public Git.

## Evidence / handoff

- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: verify effective shared claim and exact canonical base, then implement standalone synthetic screening. No other implementation prerequisite. No implementation or test results yet. LEADS-006 performs the later integration; this ticket does not.
