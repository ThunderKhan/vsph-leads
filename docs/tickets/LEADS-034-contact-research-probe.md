# LEADS-034 — Independent business contact research feasibility

- Milestone: M0
- Status: DRAFT
- Proposed lane: B — colleague (login pending)
- Owner: Unassigned
- Reviewer: Unassigned (other developer)
- Approval: Pending shared scope/claim confirmation
- Blocked by: None
- Branch/base: Not assigned
- Risk: Standard
- Proposed writable scope: `spikes/m0/contacts/**` and this ticket file only
- Shared contract: existing read-only M0 fixture conventions in [OWNERSHIP.md](OWNERSHIP.md); no changes to shared contracts.
- Suggested branch: `leads/LEADS-034-contact-research-probe`

## Objective / independently verifiable outcome

Build a standalone extractor accepting a synthetic company ID and supplied fictional public contact/about page text or HTML. Return official enquiry channels and public professional roles, with evidence, relevance and uncertainty. Rank using simple explicit role rules. No need for discovery or audit outputs.

## Required reading

[START](../../START.md), [AGENTS](../../AGENTS.md), [ENGINEERING](../../ENGINEERING.md), [STATE](../../STATE.md), [tracker](README.md), [ownership](OWNERSHIP.md); [Discovery](../07_DISCOVERY.md) contact research; [Security](../12_SECURITY.md) §§3–5; [Data](../10_DATA.md); [Evaluation](../11_EVALUATION.md). Read relevant installed skill entrypoints. No dependency on another M0 implementation.

## Non-goals and exclusive write scope

No fetching live sites, guessed emails, SMTP verification, private personal details, profile scraping, outreach, model calls, shared storage, production ranking policy or shared dependency changes.

Create all implementation, local manifests (if needed), fixtures, tests, README and synthetic outputs inside the assigned directory. Do not write to `spikes/m0/runtime/`, sibling spike directories, root manifests, lockfiles, CI, shared configuration, production modules, STATE or tracker. Use your own isolated environment and explicit commands; generated caches and private files stay outside Git. Read other paths only for context. If shared edits are necessary, stop and obtain a separate serialized change. Do not import another spike or require it for tests. Verify changed paths against your branch base before review.

## Acceptance criteria

- [ ] Fixture returns source-backed official business enquiry channels and relevant roles with candidate_id, source URL, captured_at UTC, evidence excerpt, channel/role and documented relevance reason.
- [ ] Duplicates normalized without combining unrelated companies; missing or ambiguous contact is explicit unknown; unrelated, private or unsupported contact values excluded; no guessed email.
- [ ] Output synthetic contact JSON fixture, reproducible tests and review note on data minimization, source restrictions and retention decisions still required.
- [ ] Standalone fixture run and tests pass on a clean checkout without any other M0 implementation; exact commands and environment recorded.
- [ ] Scoped diff contains only reserved directory and this ticket. Independent human reviewer confirms behavior, safety, evidence and write scope.

## Verification and rollback

Test controlled contact/about fixtures with relevant roles, duplicates, unrelated business, no contact, misleading text and private/guessed values. Record commands, output and limitations; no external requests required. Revert the scoped commit if necessary; no migration, credential or shared state effects. An unavailable service or permission is BLOCKED/NOT RUN, not a pass. No real prospect data or secrets in public Git.

## Evidence / handoff

- Revision, checks, skills actually read: Pending (NOT RUN).
- Independent review and integration: Pending.
- Next authorized action: confirm scope, owner, reviewer, shared base and exact claim. No other implementation prerequisite. LEADS-006 performs the later integration; this ticket does not.
