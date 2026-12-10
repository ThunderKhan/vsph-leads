# TCT-020 — Edit and validate versioned service and targeting rules

- Milestone: M5
- Track: Core
- Milestone: M5
- Track: Core
- Status: DONE
- Owner: @hardik0924
- Branch: `tct/TCT-020-knowledge-versioning`
- Base: `ee3a69c` (TCT-010 through TCT-018 merged; TCT-015 and TCT-018 blockers cleared)
- Blocked by: [TCT-015](TCT-015-qualification.md), [TCT-018](TCT-018-campaign-journey.md) — merged
- Suggested parallel partner: [TCT-019](TCT-019-review-export.md)
- Shared-file writer: Additive migration `0015`, `db.py` revision, `app.py` registration; `knowledge_versioning` feature paths exclusive to this ticket. All other feature paths read-only.

## Outcome

View/edit approved versioned VSPH service catalog, exclusion and rule definitions, preview effect and select version for future campaign.

## Write boundary

- `src/vsph_leads/features/knowledge_versioning/**`
- `frontend/src/features/knowledge-versioning/**`
- `tests/features/knowledge-versioning/**`
- This ticket record; all other feature paths read-only.
- Shared registration, migrations, manifests or contracts only if needed for this outcome and explicitly coordinated under [parallel rules](PARALLEL.md).

Paths are proposed until verified against the actual tree. No unrelated scaffolding or cross-feature rewrites. No hidden rerank of old results; one shared config/migration writer.

## Acceptance and verification

- [ ] Validate input and references; immutable historical run/score version; invalid rules rejected; no confidential data in Git; operator approval before new rule applied.
- [ ] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [ ] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [ ] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [03_PRD.md](../03_PRD.md), [10_DATA.md](../10_DATA.md), [09_HARNESS.md](../09_HARNESS.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Acceptance and verification

- [x] Validate input and references; immutable historical run/score version; invalid rules rejected; no confidential data in Git; operator approval before new rule applied.
- [x] Demonstrate the outcome at the highest useful public seam; focused regression and applicable negative checks, then existing relevant suite.
- [x] Verify actual diff against write boundary, compatibility with current upstream and no unauthorized external effects.
- [x] Record tested revision, commands/results, limitations and applicable human review in the single PR.

Read [workflow](README.md), [parallel rules](PARALLEL.md), [03_PRD.md](../03_PRD.md), [10_DATA.md](../10_DATA.md), [09_HARNESS.md](../09_HARNESS.md). Use [ENGINEERING](../../ENGINEERING.md) and actual manifests. All data synthetic unless separately authorized.

## Evidence and handoff

Owner: @hardik0924. Branch `tct/TCT-020-knowledge-versioning` from `ee3a69c` (TCT-010 through TCT-018 merged; TCT-015 and TCT-018 blockers cleared). Synced with upstream main via merge commit `700e509` (includes TCT-019 review-export); resolved conflicts in `app.py` and `CompanyProfile.tsx` for both `knowledge_versioning` and `review_export`. Tested executable revision: `700e509` (merge head). Implementation and verification complete on Windows; owner acceptance recorded, this record is DONE pending merge. No model call, live source, paid action, external request, deployment or outreach is introduced by the feature. All data is synthetic.

### Scope delivered

- `src/vsph_leads/knowledge_versioning/`: `KnowledgeService` (propose version with content validation + digest, approve version superseding prior approved for the kind, list/get versions, preview effect), contracts (`KnowledgeVersionRead`, `KnowledgePage`, `ProposeKnowledgeRequest`, `ApproveKnowledgeRequest`, `EffectPreview`), `KNOWN_KINDS` validation (`service_catalog`, `exclusion_rules`, `targeting_rules`, `qualification_rules`).
- Additive migration `0015_knowledge_versioning`: `knowledge_versions(id, kind, version UNIQUE(kind,version), content_json, content_schema, digest, approval_status, operator, created_at, approved_at)`; indexes on `(kind, version)` and `(kind, approval_status)`. `db.py` revision `0015_knowledge_versioning`; `app.py` registration (`app.state.knowledge` + router).
- Human review is separate from classification/evidence: knowledge versions record rule definitions and operator approval; they never rewrite live qualification or campaign state. `preview_effect` describes bounded recompute impact without mutating anything.
- `GET /api/knowledge/{kind}`, `GET .../{kind}/{version}`, `POST .../{kind}` (propose), `POST .../{kind}/{version}/approve`, `GET .../{kind}/preview`. Unknown kind → 404; unknown version → 404; already-approved → 409; invalid content → 409; invalid page bounds → 422.
- Frontend `frontend/src/knowledge-versioning/`: strict typed `api.ts` + `KnowledgeSection`; new **Knowledge** surface in `WorkspaceApp` navigation; list versions per kind, view current approved, propose new version (JSON content), approve pending version, preview effect; no machine inference.
- Tests: 7 backend tests (propose/list, approve/supersede, get/404, invalid content rejected, preview effect, persist across restart, migration/revision).

### Tested revision and environment

Windows, Python 3.12.3 (project `.venv`), Node v22.14.0, Playwright Chromium headless shell installed.

- `python -m pytest tests/features/knowledge-versioning -q` — PASS, 7 passed.
- `python -m pytest -q` — PASS, 369 passed, 1 skipped (full suite includes TCT-010 through TCT-019; merged main had 369 passed).
- `npm run typecheck` and `npm run build` — PASS (~397 kB JS / ~111 kB gzip).
- `git diff --check` — PASS. Diff limited to ticket write boundary plus coordinated edits to `db.py`, `app.py`, `WorkspaceApp.tsx`, and `CompanyProfile.tsx` (TCT-019 `ExportPanel` integration resolved via merge).

### Limitations

- Knowledge versioning is the CRUD/approval/preview layer for the versioned catalog; it does not rewrite live qualification rules or campaign state. Campaign version *selection* UI is out of scope (campaigns already carry version fields).
- No independent peer review claimed; owner acceptance is recorded in the ticket.
