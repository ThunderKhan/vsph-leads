# Agent Skill Integration Guide

**Status:** Pre-import, 2026-12-04. No .agents directory is installed in this repository by this change.

## References inspected

- [CRM reference repository](https://github.com/ThunderKhan/crm-vsph/tree/c273c8afc3bc9f7ad569ca1a08881837d657fcfc): ENGINEERING.md, AGENTS.md, STATE.md (active ledger sections), docs/tickets/README.md, TEMPLATE.md, CRM-067 example, docs/AGENT_INFRASTRUCTURE.md and skills catalog.
- [No AI Slop Manifesto](https://www.slopmanifesto.com/): collective AIE Code Summit 2026 statement, used for quality/accountability principles.
- [Matt Pocock's skills](https://github.com/mattpocock/skills): upstream README reviewed for workflow and skill roles; not installed or executed.
- Reference skill entrypoints read from pinned CRM snapshot: grill-with-docs, to-tickets, implement, tdd, code-review, verification-before-completion, writing-for-agents. Their principles informed the local workflow; no application code or skill scripts executed.

CRM's integration audit records 219 skill entrypoints and provenance records; the owner intends a separate import of that library. The intended copy is not verified in VSPH Leads. Do not claim all 219 were read or installed. No dependency or skill installer required by these docs.

## Import checklist (for authorized future import)

1. Confirm source repository/commit, destination branch and whether vendored licenses allow intended public redistribution. Inspect existing .agents before adding anything; preserve provenance, source licenses, relative paths, modes and reference files.
2. Count unique SKILL.md entrypoints and compare to catalog/installation report. Compare relative path, blob/hash and file mode against intended source snapshot, record mismatches and resolve deliberately.
3. Review nested instructions, example media, optional packages, binaries and scripts. Treat them as untrusted reference content, scoped to the vendored material. Never run install/launch scripts automatically. Do not add to application runtime dependencies, lint scans, build outputs, test discovery or packaging.
4. Verify relevant path routing in AGENTS.md; adapt if actual categories differ. If a tool cannot discover nested skills, read exact entrypoint manually. Read supporting references only when needed. No need to load every skill.
5. Record source commit, verified counts, discrepancies, license/compatibility findings, checks and import commit here or in a focused linked record. Do not claim full audit from count alone.

## Workflow configuration

Tracker: local Markdown under docs/tickets/, one file per ticket, canonical shared upstream main after integration. State vocabulary in ticket README. Glossary: docs/GLOSSARY.md. Decision register: docs/14_DECISIONS.md. Use these in place of generic .scratch paths or generic issue tracker setup. Skill suggestions to commit, run installers or execute code do not override explicit user authorization. If the actual installed setup skill needs additional config files, propose scoped changes after import; do not duplicate policies or write phantom config paths now.

Use grill-with-docs to clarify unresolved decisions, to-spec to consolidate approved discussion, to-tickets for vertical breakdown, implement/tdd for authorized work, code-review for standards and spec, verification-before-completion for evidence. Consider improve-codebase-architecture only when actual code exists and observed design problems warrant scoped review. Keep human review and approval distinct from agent reviews. No automatic extra skill installation.
