# TCT-005 — Discover sourced businesses and persist unique identities

- Milestone: M1
- Track: Core
- Status: IN_REVIEW (pending full-checkout/browser verification and human risk disposition)
- Owner: @ThunderKhan
- Branch: `tct/TCT-005-source-discovery`
- Base: `6e6ddf9564998b6ded6f79f27324f691362cf753`
- Blocked by: [TCT-003](TCT-003-seeded-discovery.md)
- Suggested parallel partner: [TCT-006](TCT-006-company-profile.md)
- Shared-file writer: Eligible for the shared-write slot when coordinated; exact paths confirmed on start.

## Outcome

From approved source or recorded response through normalized candidate/identity persistence to searchable result cards and CLI. Retain unresolved status and provenance.

## Write boundary

- `src/vsph_leads/discovery/**`
- `frontend/src/discovery/**`
- `tests/features/discovery/**`
- This ticket record; all other feature paths read-only.
- Shared registration, migrations, manifests or contracts only if needed for this outcome and explicitly coordinated under [parallel rules](PARALLEL.md).

Paths are proposed until verified against the actual tree. No unrelated scaffolding or cross-feature rewrites. Use the shared seed/identity contract; no other feature writes.

## Acceptance and verification

- [ ] Source policy/preflight; quota/blocked/error/unknown; duplicate aliases no duplicate company; source and evidence refs; no invented target. Live permitted source validation only with explicit authorization; recorded transport tests independent.
- [ ] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [ ] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [ ] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [07_DISCOVERY.md](../07_DISCOVERY.md), [10_DATA.md](../10_DATA.md), [12_SECURITY.md](../12_SECURITY.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Evidence and handoff

### Implementation candidate — 2026-12-08

Coordinator assigned this ticket and directed continuing from the merged synthetic foundation without reopening TCT-003. Scope maps proposed feature paths to existing discovery modules; necessary shared edits limited to `src/vsph_leads/db.py`, `src/vsph_leads/cli.py`, and additive `migrations/versions/0002_source_discovery.py`. No manifest, other ticket, M0 probe, A2UI, profile-feature or upstream main changes. Shared slot intent established by assignment; combined integration and exact-revision risk disposition pending.

- Recorded adapter: fixed fictional `synthetic_directory_v1` recordings and explicit confirmation; all other sources denied, zero request budget stops acquisition. Normalized query and optional city/industry; one recorded request, 1–20 candidates, bounded cursor. Statuses distinguish ok, empty, partial, blocked, quota_exhausted, policy_denied, error and unknown. Unknown query is not empty. Invalid source records rejected, unusable website hints retained as unknown with explicit invalid hint status. URLs restricted to synthetic HTTP(S) `.test`; no external calls. No live provider/license/coverage validation authorized.
- Persistence: single additive migration preserves `0001_seed`. Source-qualified record IDs distinct from stable company IDs. Explicit alias with corroborating location and website evidence can link to a stored record; names/domains alone never merge. Missing/conflicting alias target stays separate and ambiguous. Existing mapping is immutable; conflict requires future review, not automatic destructive merge. Immutable observations retain recorded timestamp, attribution, query, source ID, alias claim, resolution note and run reference. Retry of identical request/recording returns same run and IDs. SQLite BEGIN IMMEDIATE serializes identity writes and migration; commit is atomic. No live operator DB touched.
- Public interfaces: `POST /api/companies/discover`, `discover-recorded` CLI use same service. Legacy `IdentityRead`, `EvidenceRead` and seed response values unchanged; optional `CompanyRead.source_details` holds separate typed source observations and identity/website-resolution statuses (source-linked does not mean verified). Old seed fixture unchanged; representative sourced-company fixture at `tests/features/discovery/fixtures/recorded-company.json`. Consumers must inspect source_details to see recorded observations and ambiguity; seed evidence remains distinct. Discover keeps stored search separate from explicit synthetic replay, shows outcome, evidence count/attribution and uncertainty. TCT-006 owns contextual profile; no profile implementation added here.

### Verification evidence

Agent Linux reconstructed exact source subset from upstream (not full Git checkout; DNS blocked); Python 3.13.5 and relevant pinned runtime versions installed. Initial tracer test failed collection because source module did not exist, then passed. `PYTHONPATH=src python -m pytest tests -q`: 20 passed, 1 skipped (new browser test requires built frontend), 14.52s. Includes 4 original backend tests, 6 seed recovery regressions on new schema, 10 source-discovery tests: API/CLI retry, policy/bounds/statuses, corroborated alias and conflicts, missing/invalid hint, pagination/out-of-order alias, concurrent eight-worker replay, backup/restore, original-schema upgrade, transaction rollback and orphan FKs, representative read contract. `PYTHONPATH=src python -m compileall -q src migrations tests`: PASS. Global TypeScript 5.8.3 `tsc --noEmit --strict --target es2022 --lib es2022,dom src/discovery/api.ts`: PASS (API module only). New source UI browser test written, NOT RUN; original browser test not reconstructed. No full frontend typecheck/build, browser, new Windows tests or M0 rerun claimed. Earlier owner Windows transcript verified locked setup, Vite build/typecheck and 5/5 original application tests at base. User reported standalone prerequisite test path missing; six equivalent recovery tests now included in this slice. No configured CI/lint claims. Skills read: implement, tdd, database-migration, verification-before-completion; self-review only. No independent human review or blanket risk acceptance claimed. Remaining full-checkout and human acceptance required; acceptance boxes stay open pending evidence.

### Windows verification and demonstration (isolated worktree)

```powershell
uv sync --locked --extra test
Push-Location frontend
npm ci
npm run typecheck
npm run build
Pop-Location
uv run playwright install chromium
uv run pytest -q
uv run python -m compileall -q src migrations tests
git diff --check upstream/main...HEAD
```

Only use a new temporary database for demo:

```powershell
$env:VSPH_LEADS_DB = Join-Path $env:TEMP ("vsph-recorded-" + [guid]::NewGuid() + ".sqlite3")
uv run vsph-leads init
uv run vsph-leads import-seed tests/contracts/seed.json
uv run vsph-leads discover-recorded forge --confirm
uv run vsph-leads discover-recorded forge --confirm
uv run vsph-leads search forge
uv run vsph-leads discover-recorded "forge refresh" --confirm
uv run vsph-leads serve
```

Open `http://127.0.0.1:8765/`, search `forge`, run recorded `blocked`, `partial` and `missing website`; stored records remain searchable. No operator migration, live discovery or outreach. Review exact diff, combined upstream and shared-contract compatibility; do not mark DONE or merge before technical verification and human risk disposition.
