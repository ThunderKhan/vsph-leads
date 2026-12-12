# TCT-R-001 — Show discovery intelligence Overview in a shared application shell

- Milestone / track: TCT-R / Frontend redesign
- Status: OPEN (pending backlog integration and applicable prerequisites)
- Owner: Unassigned
- Blocked by: None (verify current merged TCT-016 and existing navigation behavior)
- Suggested parallel partner: None
- Shared-file writer: Required: sole writer of shared shell, styles and navigation during this ticket

Read [redesign contract](TCT-R-REDESIGN-CONTRACT.md), [workflow](README.md), [parallel rules](PARALLEL.md), [DESIGN](../../DESIGN.md), [ENGINEERING](../../ENGINEERING.md) and [AGENTS](../../AGENTS.md). These are binding; ticket-specific criteria add to the shared verification gate.

## Outcome

Management sees the total number of distinct stored businesses and supporting discovery coverage at a glance in a coherent VSPH workspace. Deliver a fully working Overview plus the minimum exercised shared shell and primitives required to support all other pages, not a horizontal component-library project.

## Design and user stories

- As a manager, I can immediately see how many businesses are stored, investigated and awaiting opportunity review, then inspect actual records.
- As an operator, I can navigate every existing surface through a consistent white sidebar and sticky header without losing deep links or existing workflows.
- The hero metric is total distinct stored businesses, not revenue or worker count. Primary CTA opens Discover. Supporting coverage, qualification/review counts, recent businesses, priority opportunities, current research and actionable failures are visually subordinate. Use clear timestamps/scope and explicit denominators. Industry/geography breakdown (no map), trend and contact coverage only when complete authoritative data exists; show unavailable or omit otherwise, not a chart of recent eight items. All-time scope is baseline; selectable periods only if accurate date-based projection exists.
- Use a single high-value visual comparison (trend if supported; otherwise audited vs unaudited coverage). Compact recent-record table with real links, priority opportunity intervals and human disposition, separate audit attempts vs company coverage. First-run empty state points to Discover; errors distinguish unavailable from zero.
- Header/side navigation: 256px white desktop sidebar per DESIGN, compact responsive behavior; sticky white header, labelled active destination. Preserve all six old routes until R-005 supplies replacement (temporary Assistant access acceptable); reserve global header seam without an inert Ask AI button. Maintain URL query, browser history and focus. New components use real existing workflows; extract shared button/input/card/table/status/empty/loading/dialog/drawer patterns as needed and document usage. Do not re-style feature-local internals outside scope.

## Write boundary

- Actual baseline: `frontend/src/overview/{WorkspaceApp.tsx,Overview.tsx,api.ts,overview.css}`, `frontend/src/styles.css`, `frontend/src/main.tsx` if needed; focused shared UI directory only if justified by actual use; `tests/features/overview/**` and existing navigation/browser coverage.
- Read actual overview API/service and DTO. Current OverviewData is all_stored_workspace, contains coverage, run/audit counts, bounded recent/ranked lists, not a full temporal/industry/contact aggregation. If needed, narrow additive read projection in existing overview service and tests, no migration; document counting semantics and preserve existing clients. If source data insufficient, explicitly defer optional visualization rather than fabricate.
- No new data mutation, provider/config changes, redesign of other pages, dependency/framework migration, release claims or change to scoring.

## Acceptance and verification

- [ ] Shared shell follows DESIGN.md exactly; actual Overview renders with the distinctive discovery focal metric and working navigation. Existing Discover, Campaigns, Knowledge, Assistant and Operations routes still reachable before migration; URL back/forward and focused deep links preserved.
- [ ] Distinct counts and audit attempts reconcile against known fixture including duplicates, missing site/evidence and multiple assessments; review dispositions independent of qualification and saved state. Empty database is a true zero; loading/error/partial not misrepresented.
- [ ] Recent business and opportunity navigation opens correct company/section; active/terminal run links preserve real IDs; unsupported aggregate/drilldown not offered as functioning.
- [ ] Real empty, populated, stale/error/retry, long text, narrow layout, keyboard/focus/zoom and reduced-motion verified; screenshot before/after at same fixture; inspect all shared-shell consumers for regressions.
- [ ] Shared tokens, primitives and navigation contract documented in code-adjacent guidance or this ticket; no speculative abstraction or unrelated global CSS regressions. Existing tests/commands and common gate pass; rollback focused and non-destructive.

## Skill routes and recovery

[interface-design](../../.agents/skills/05-ui-ux/interface-design/SKILL.md), [impeccable](../../.agents/skills/02-anti-slop/impeccable/SKILL.md), [better-layout](../../.agents/skills/03-typography-color/better-layout/SKILL.md), [design-system](../../.agents/skills/01-design/design-system/SKILL.md), [design-system-patterns](../../.agents/skills/05-ui-ux/design-system-patterns/SKILL.md), [better-colors](../../.agents/skills/03-typography-color/better-colors/SKILL.md), [better-typography](../../.agents/skills/03-typography-color/better-typography/SKILL.md), [better-motion](../../.agents/skills/04-motion/better-motion/SKILL.md), [better-accessibility](../../.agents/skills/16-accessibility/better-accessibility/SKILL.md), [composition-patterns](../../.agents/skills/06-frontend/composition-patterns/SKILL.md), [react-best-practices](../../.agents/skills/06-frontend/react-best-practices/SKILL.md), [playwright](../../.agents/skills/10-testing/playwright/SKILL.md), [tdd](../../.agents/skills/10-testing/tdd/SKILL.md), [verification-before-completion](../../.agents/skills/09-engineering/verification-before-completion/SKILL.md). Read exact files and applicable references before the relevant phase. Use the shared contract's recovery loop whenever stuck; reopen the ticket, design/engineering source and actual public contract before changing direction. Log actual skills read and applied. No automatic tool installation or external service use.

## Evidence and handoff

Pending: owner, branch/base, exact tested SHA, source and visual baseline, implementation, tests, visual review, skills/references used and human acceptance. No checks run and no completion claimed. Record PASS/FAIL/BLOCKED/NOT RUN and evidence in the single implementation PR. Use rollback described above and shared contract; DONE (on merge) only after required evidence and acceptance.

## Detailed visual acceptance

- [ ] Read and implement the applicable screen contract, shared layout, state/motion matrix and visual finish gates in [TCT-R-UI-UX-SPEC.md](TCT-R-UI-UX-SPEC.md); attach the required before/after review packet, actual findings and recapture evidence. Record missing checks honestly; visual approval is not implied by a passing build.

## Supplemental skill-derived acceptance

Focused references: [charles-design-laws](../../.agents/skills/05-ui-ux/charles-design-laws/SKILL.md), [charles-design-tips](../../.agents/skills/05-ui-ux/charles-design-tips/SKILL.md), [web-design-guidelines](../../.agents/skills/05-ui-ux/web-design-guidelines/SKILL.md), [screen-reader-testing](../../.agents/skills/16-accessibility/screen-reader-testing/SKILL.md), [narrow-react-prop-types](../../.agents/skills/06-frontend/narrow-react-prop-types/SKILL.md). Read the original files when working on the relevant concern; follow [section 8 of the UI/UX specification](TCT-R-UI-UX-SPEC.md#8-supplemental-skill-derived-quality-requirements-catalog-review). Reuse the existing test and review packet, no new PR or framework.

- [ ] Five-second review: total distinct businesses, current scope and Open Discover identifiable; no competing decorative KPI grid. Check number alignment/precision, actual unknown/zero semantics, shell landmarks, meaningful links/history, skip/focus and responsive sidebar; verify all live shared component props/consumers, no fixture-only affordance.
