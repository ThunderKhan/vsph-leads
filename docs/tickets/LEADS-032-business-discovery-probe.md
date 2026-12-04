# LEADS-032 — Independent business discovery feasibility

- Milestone: M0
- Status: DRAFT
- Proposed lane: B — colleague (login pending)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending shared scope/claim confirmation
- Blocked by: None
- Branch/base: Not assigned
- Risk: Standard
- Proposed writable scope: `spikes/m0/discovery/**` and this ticket file only
- Shared contract: existing read-only M0 fixture conventions in [OWNERSHIP.md](OWNERSHIP.md); no changes to shared contracts.
- Suggested branch: `leads/LEADS-032-business-discovery-probe`

## Objective / independently verifiable outcome

Build a standalone CLI or script that accepts sector/location or synthetic seed records and returns normalized candidate hints from a recorded permitted-source response. Compare plausible low/no-cost discovery sources on terms, quotas, coverage and data fields; recommend one for owner approval. Implement seed/CSV parsing and normalization, not persistent identity resolution.

## Required reading

[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [tracker](README.md), [ownership](OWNERSHIP.md); [Discovery](../07_DISCOVERY.md) §§2–4; [Security](../12_SECURITY.md); [Evaluation](../11_EVALUATION.md). Read relevant installed skill entrypoints. No dependency on another M0 implementation.

## Non-goals and exclusive write scope

No website fetching/auditing, contact extraction, model integration, shared database, production source adapter or actual live requests without separate approval.

Create all implementation, local manifests (if needed), fixtures, tests, README and synthetic outputs inside the assigned directory. Do not write to `spikes/m0/runtime/`, sibling spike directories, root manifests, lockfiles, CI, shared configuration, production modules, STATE or tracker. Use your own isolated environment and explicit commands; generated caches and private files stay outside Git. Read other paths only for context. If shared edits are necessary, stop and obtain a separate serialized change. Do not import another spike or require it for tests. Verify changed paths against your branch base before review.

## Acceptance criteria

- [ ] Independent synthetic source response yields candidate_id, name, candidate website URL (nullable), source URL/record ID, observed_at UTC and attribution; query or seed input is documented.
- [ ] Malformed rows, empty results, blocked/quota outcomes and duplicate input records handled explicitly; no site found is not proof a site is absent; ambiguous identities are not silently merged.
- [ ] Source comparison documents permission/license/policy, coverage, quota/cost and gaps; no unsupported free coverage claims. Live-source tests are opt-in, report NOT RUN otherwise.
- [ ] Standalone fixture run and tests pass on a clean checkout without any other M0 implementation; exact commands and environment recorded.
- [ ] Scoped diff contains only reserved directory and this ticket. Independent human reviewer confirms behavior, safety, evidence and write scope.

## Verification and rollback

Use deterministic synthetic source/CSV fixtures, injected transport and local-only tests. Include malformed, repeated, missing URL, quota and denied-policy cases. Provide candidate JSON fixture and standalone reproduction command. Revert the scoped commit if necessary; no migration, credential or shared state effects. An unavailable service or permission is BLOCKED/NOT RUN, not a pass. No real prospect data or secrets in public Git.

## Evidence / handoff

- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: confirm scope, owner, reviewer, shared base and exact claim. No other implementation prerequisite. LEADS-006 performs the later integration; this ticket does not.
