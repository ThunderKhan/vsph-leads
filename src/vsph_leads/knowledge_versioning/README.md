# Knowledge versioning (TCT-020)

View/edit approved versioned VSPH service catalog, exclusion and rule
definitions, preview effect and select version for future campaign.

## Seam

- `KnowledgeService.propose_version(kind, ProposeKnowledgeRequest)` validates
  kind-specific content, computes a content digest and inserts a `pending`
  version (version = current max + 1 per kind).
- `approve_version(kind, version, ApproveKnowledgeRequest)` marks the version
  `approved` and supersedes the previously approved version for that kind;
  history is immutable.
- `list_versions` / `get_version` read current and historical versions.
- `preview_effect(kind)` describes the bounded recompute/affected scope without
  mutating anything (qualification_rules would re-run stored opportunity
  assessments; others describe affected scope).
- Endpoints: `GET /api/knowledge/{kind}`, `GET .../{kind}/{version}`,
  `POST .../{kind}` (propose), `POST .../{kind}/{version}/approve`,
  `GET .../{kind}/preview`.
- Unknown kind → 404; unknown version → 404; already-approved → 409;
  invalid content → 409; invalid bounds → 422.

## Scope

Synthetic scope only. This is the CRUD/approval/preview layer for the versioned
knowledge catalog; it does not rewrite live qualification or run campaigns.
Additive migration `0015_knowledge_versioning` (`knowledge_versions`).
