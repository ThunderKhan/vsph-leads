# VSPH Leads — Ticket Workflow and Backlog

Adapted from the CRM's version-controlled ticket workflow and the tracer-bullet approach in Matt Pocock's to-tickets skill. Use for substantive features, multi-session work, cross-layer changes or high-risk work. Small isolated documentation fixes can use an equivalent concise checklist without bureaucracy.

## 1. Source of truth and shared ownership

Use one Markdown file per ticket: LEADS-NNN-short-slug.md (three digits minimum; increment without reuse). Template: [TEMPLATE.md](TEMPLATE.md). Allocate IDs against current canonical tracker and reserve them through an approved shared change; never independently allocate same range on two forks. This directory is the authoritative detailed record, STATE.md is a concise summary. GitHub Issues/Projects may later replace the tracker by explicit team decision; do not maintain competing statuses or create external issues automatically. Assigning a Markdown ticket means updating its Owner field in a reviewed shared commit, not setting a native GitHub issue assignee.

During bootstrap, fork main contains the documents. Before two developers start, integrate this baseline into vsph-global/vsph-leads main with approval. Each developer synchronizes from upstream, proposes claim/assignment on shared tracker through coordinator or a small PR, and waits until shared claim is confirmed before implementing. Assign one GitHub login as owner, other developer as reviewer. Coordinator reserves IDs, handles conflicting claims and integrates changes. A local edit alone is not a shared claim. No private contact details in public ticket records.

## 2. Ticket structure and approval

Read relevant specs and actual code; clarify unresolved decisions. Break approved scope into smallest meaningful end-to-end slices, each demoable/verifiable independently. Include dependencies, scope, out-of-scope, affected interfaces, test seams, risk, acceptance criteria, rollback and evidence. Prefer one narrow behavior through persistence/domain/API/CLI/UI as necessary rather than tickets for entire backend or frontend. Foundation or feasibility tickets can deliver independent tested contracts/results; explain why they are prerequisite. No fake verticals or dependency cycles. Explicitly separate blocking edges from optional coordination.

Draft breakdown is not a schedule or approval. Team reviews granularity, edges and acceptance; then coordinator approves individual tickets. A dependency is satisfied only when its required integration/acceptance evidence exists. If approved but blocked, mark BLOCKED; no implementation until READY and claimed.

## 3. Status lifecycle

| Status | Meaning |
| --- | --- |
| DRAFT | Proposed scope; not authorized to implement. |
| BLOCKED | Approved scope awaiting prerequisite, decision or resource; record blocker and unblock condition. |
| READY | Scope approved, dependencies satisfied, criteria and seams clear, eligible for claim. |
| IN_PROGRESS | Shared claim confirmed, named owner/branch/base, work authorized. |
| IN_REVIEW | Implemented on branch, initial evidence recorded; reviewer/integration pending. |
| DONE | Criteria verified, review findings resolved and integrated into intended target or explicitly accepted by maintainer; record proof. |
| CANCELLED | Explicitly withdrawn with reason; ID not reused. |

Transitions: DRAFT → READY/BLOCKED after approval; READY → IN_PROGRESS after shared claim; IN_PROGRESS → BLOCKED or IN_REVIEW; IN_REVIEW → IN_PROGRESS for requested changes or DONE after integration. Blocked returns READY when verified. Cancel only by agreement; reopen with reason and updated acceptance. Missing reviewer or failed required check stays IN_REVIEW/BLOCKED as appropriate, not DONE. Avoid retroactively marking draft work approved.

## 4. Two-developer execution model

1. Coordinator reads canonical main, reviews dependencies and assigns approved ticket to one developer. Record owner (@login), reviewer, approval reference and date.
2. Developer syncs fork, claims ticket on shared tracker and branches from agreed upstream revision. Example branch leads/LEADS-001-manual-seed. Use own branch or separate worktree; do not share a writable feature branch by default.
3. Developer reads AGENTS, ENGINEERING, ticket and relevant skills; announces affected files/contracts. Coordinate schema/API/shared config changes before parallel work; freeze contract or use compatible additive change.
4. Implement only ticket; run red/green and applicable regression gates; update own ticket with evidence and exact revision. Push/PR only as authorized. PR targets organization main when permitted, references ticket ID and includes verification/handoff; no automatic merge.
5. Other developer reviews scope and standards independently, inspects diff/tests and actual evidence. Record findings and verdict. High-risk work requires human approval even if automated review green. Fix and rerun affected gates.
6. Designated integrator merges only approved exact revision, checks target, marks DONE with integration reference and reconciles STATE. Other developer fetches latest upstream before next work.

Parallelism: start two READY tickets only if no blocking edge or shared mutable interface collision. One owner per ticket, one writer per shared migration/contract; coordinate integration order, use additive contracts and review dependency changes. If conflicts emerge, pause affected work and coordinate rather than overwrite or force-push. Reassign explicitly with handoff; no ghost ownership or hidden session commitments. Prefer one active ticket per developer; reviewing colleague's ticket can overlap.

Local workflow example (after canonical baseline integrated and authorized):
```powershell
git fetch upstream
git switch main
git merge --ff-only upstream/main
git switch -c leads/LEADS-NNN-short-slug
# Work only after shared claim and approval; inspect changes and run actual checks.
git status --short
git diff
# Stage explicitly scoped files; commit/push only when authorized.
```
If fork main diverged, inspect and reconcile; never force-reset or discard user changes. Separate remote actions require authorization. Ticket metadata records branch/base; Git proves actual integration.

## 5. Verification and handoff

Use [ENGINEERING.md](../../ENGINEERING.md). Record commands and actual PASS/FAIL/BLOCKED/NOT RUN, relevant revision, environment and artifacts. Acceptance items require evidence. Reviewer checks spec vs behavior, architecture/maintainability, security and failure paths, negative tests, no scope drift. Report absent independent review rather than substituting self-review. Preserve private data/secrets, only synthetic fixtures or redacted authorized reports. Handoff includes remaining risks, dependency/contract changes, exact next authorized action and status. Update ticket at meaningful boundaries; integrator updates root [STATE.md](../../STATE.md) to avoid simultaneous edits. Reconcile against Git when conflict. No implementation plan, deadlines or staffing commitments set by this workflow.

## 6. Draft starter tickets (not implementation authorization)

These are examples of how vertical slices and parallel ownership will work, not the full approved backlog. The full breakdown, ordering and implementation discussion are deferred. All three start DRAFT and unassigned. Read individual files for authoritative status and owner.

| ID | Outcome | Blocking edges (proposed) |
| --- | --- | --- |
| [LEADS-001](LEADS-001-local-seed-workspace.md) | Enter and persist a synthetic company seed through a minimal local interface | None; scope approval required |
| [LEADS-002](LEADS-002-evidence-backed-site-check.md) | Run one bounded website audit and inspect its stored evidence | LEADS-001 |
| [LEADS-003](LEADS-003-model-provider-preflight.md) | Select and test an explicit OpenAI or Ollama provider configuration | LEADS-001 shared interface/lifecycle contract |

After the common foundation is approved and integrated, 002 and 003 illustrate independent work that *may* proceed in parallel if shared storage/API contracts are agreed. No owner, estimate, approval or runtime test is fabricated. Expand the real backlog only after the owner approves breakdown and dependencies.
