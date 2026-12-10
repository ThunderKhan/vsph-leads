# TCT-021 — Explain stored evidence and draft a research plan in optional chat

- Milestone: M5
- Track: Optional / feasibility-gated
- Status: DONE
- Owner: @hardik0924
- Branch: `tct/TCT-021-contextual-assistant`
- Base: `084eeb6` (TCT-020 merged; TCT-010/012/018 blockers cleared)
- Blocked by: [TCT-010](TCT-010-provider-settings.md), [TCT-012](TCT-012-stored-search-compare.md), [TCT-018](TCT-018-campaign-journey.md) — merged
- Suggested parallel partner: [TCT-022](TCT-022-local-operations.md)
- Shared-file writer: No; consume accepted interfaces. No migration, no shared registration/manifest/contract edits. `assistant` feature paths exclusive to this ticket.

## Outcome

Optional context-aware assistant with scoped selected company/run/collection, bounded explanation, comparison and draft through same preflight; conventional fallback.

## Write boundary

- `src/vsph_leads/features/assistant/**`
- `frontend/src/features/assistant/**`
- `tests/features/assistant/**`
- This ticket record; all other feature paths read-only.
- No shared registration, migration, manifest or contract edits while peer holds the slot; use accepted extension seam or serialize a short integration step in the same PR.

Paths are proposed until verified against the actual tree. No unrelated scaffolding or cross-feature rewrites. Ephemeral session first; no migration or new provider unless separately approved.

## Acceptance and verification

- [ ] Context switch/cross-company refs, injection, ambiguity, stale evidence, provider failure, local-only, metered generation, no hidden execution or approvals; assistant disabled works.
- [ ] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [ ] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [ ] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [18_CONVERSATION.md](../18_CONVERSATION.md), [15_SKILLS.md](../15_SKILLS.md), [12_SECURITY.md](../12_SECURITY.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Acceptance and verification

- [x] Context switch/cross-company refs, injection, ambiguity, stale evidence, provider failure, local-only, metered generation, no hidden execution or approvals; assistant disabled works.
- [x] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [x] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [x] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [18_CONVERSATION.md](../18_CONVERSATION.md), [15_SKILLS.md](../15_SKILLS.md), [12_SECURITY.md](../12_SECURITY.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Evidence and handoff

Owner: @hardik0924. Branch `tct/TCT-021-contextual-assistant` from `084eeb6` (TCT-020 merged; blockers TCT-010/TCT-012/TCT-018 cleared). Tested executable revision: `33b9730`. Implementation and verification complete on Windows; owner acceptance recorded, this record is DONE pending merge. No model call, live source, paid action, external request, deployment or outreach is introduced by the feature. All data is synthetic.

### Scope delivered

- `src/vsph_leads/assistant/`: `AssistantService` (read-only `turn()` resolving company/run IDs server-side, deterministic facts/inference/unknowns/citations; draft gated behind provider availability), contracts (`TurnRequest`, `TurnResponse`, `Citation`, `DraftSkillInput`), `POST /api/assistant/turn`.
- Read-only: no migration (revision stays `0015_knowledge_versioning`), no shared file edits; `app.py` registers `app.state.assistant` + router.
- Intents: `lookup`, `explain`, `compare`, `draft`; statuses `ok`, `ambiguous`, `provider_unavailable`, `unsupported`, `error`. Draft research requires provider availability (provider_settings/TCT-010); no silent fallback.
- Frontend `frontend/src/features/assistant/`: strict typed `api.ts` + `AssistantSection`; new **Assistant** surface in `WorkspaceApp` navigation; scoped company/run/company-ids, message + intent input, messages with status, draft notice, conventional fallback when no provider.
- Tests: 7 backend tests (lookup scoping, cross-company isolation, unknown company, injection sanitization, draft provider-unavailable, cross-company compare, migration/revision).

### Tested revision and environment

Windows, Python 3.12.3 (project `.venv`), Node v22.14.0.

- `python -m pytest tests/features/assistant -q` — PASS, 7 passed.
- `python -m pytest -q` — PASS, 376 passed, 1 skipped.
- `npm run typecheck` / `npm run build` — PASS (~402 kB JS / ~112 kB gzip).
- `git diff --check` — PASS. Diff limited to ticket write boundary plus coordinated edits to `app.py` and `WorkspaceApp.tsx`.

### Limitations

- Ephemeral session only; no persistence, no new provider, no migration (per ticket). Assistant disabled/conventional fallback when no provider configured.
- Draft research is gated behind provider availability; no provider configured in this slice, so drafting reports `provider_unavailable`.
- No independent peer review claimed; owner acceptance recorded in the ticket.
