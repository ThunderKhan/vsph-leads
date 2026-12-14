# TCT-R-001 — Show discovery intelligence Overview in a shared application shell

- Milestone / track: TCT-R / Frontend redesign
- Status: DONE (on merge)
- Owner: ThunderKhan (Ayan Khan)
- Branch: `tct/TCT-R-001-overview-shell`
- Base: `vsph-global/vsph-leads:main` at `0388df7aab5aa4f0f4a255c17d3bdce91a5be205`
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

## Connector implementation handoff — 2026-12-12

Owner requested connector-only branch implementation and testing in the existing Windows checkout, not a separate worktree or Vercel deployment. Branch: `tct/TCT-R-001-overview-shell`; base: `0388df7aab5aa4f0f4a255c17d3bdce91a5be205`. Remote main synchronization and empty open-PR search verified. TCT-016 merged. No main changes.

Initial implementation: shared 256px desktop sidebar with responsive inline navigation and sticky context header, skip target and preserved existing route callbacks; distinct-business focal metric with exact evidence coverage, pending review, opportunity rows, recent discoveries and subordinate research/audit activity. Existing OverviewData/service untouched. Evidence for ranked opportunities remains in the dossier rather than inventing an evidence join from bounded recent records. Scope remains recorded synthetic evidence. Root Discover route remains compatible. Shared CSS lives in overview.css and is explicitly imported by WorkspaceApp; future tickets can reuse the shell and existing callbacks. No new dependency, mutation, migration, external call or deploy.

PASS: remote baseline and source inspection. NOT RUN: local typecheck/build, pytest, browser captures, visual comparison, contrast measurements, zoom, manual assistive technology and independent review. Browser regression assertions extended for counts, coverage, narrow widths and destinations; unexecuted. The connector cannot run the full local project. Before screenshots must be captured from baseline and compared with the branch using equivalent fixtures. This is a draft for local testing, not accepted implementation; leave OPEN and all acceptance boxes unchecked. Skills actually read in this session: Impeccable entrypoint, operate, craft-floor, better-layout entrypoint, verification-before-completion; additional required skill/reference reading remains incomplete. No skill scripts executed. No completion or visual approval claimed.

### Owner visual feedback and second design iteration

Owner supplied a real screenshot after the unused-import fix at `662731ca353f3b2fbe4c773c30dd1c9ee5e9b27e`. Shell and updated Overview rendered; owner rejected the bloated default report. No full suite result was supplied. The second iteration uses Attio report grouping, Stripe's business-first hierarchy and Linear's restrained reporting density as structural references, retaining DESIGN.md branding. Relevant catalog/AGENTS routing and Impeccable distill/craft-floor were read, with Charles design laws, better-interface and typography guidance consulted (some retrieved output truncated; no exhaustive skill review claim).

Default view: one compact discovery summary, first-run instruction only when empty, side-by-side recent businesses and opportunity rows when space permits, and collapsed research/audit details with visible run counts and failure count. Exact timestamps and detailed audit counters remain accessible in disclosure or dossier. Primary Discover action remains; repeated CTAs removed. No fake analytics, additional dependencies or backend changes. Tests updated for disclosure and retained dossier navigation; not executed. New render and local typecheck/build are pending; keep OPEN.

### Third iteration — analytical dashboard

Owner supplied Stripe and Linear screenshots and explicitly authorized narrow frontend/backend analytics additions. Preserve the VSPH light brand; use open trend canvas, attention summary and compact report modules. Full 30 UTC days of daily distinct observed businesses and audit attempts are computed from retained seed/source observations and audit records, not from the recent list or invented acquisition timestamps. Repeated observations across days may count again. Current day is partial. Review breakdown is calculated from complete current dispositions. Additive optional analytics projection; no schema migration. Period controls slice the same response locally; SVG chart pointer inspection and keyboard-accessible range, row hover, button press and disclosure chevron transitions respect reduced motion. Diagnostic DOM mounts only when expanded. No chart or motion package or polling. No quantitative speedup claimed; target hardware performance, actual build, browser and full regression checks still pending. Skills consulted include Impeccable Distill, Operate, Craft Floor and Animate, better-motion, better-layout, Charles design laws and typography guidance; independent review and exhaustive remaining references NOT RUN. Existing score semantics and dossier navigation preserved. Ticket OPEN pending owner visual review and tests.

Follow-up static cleanup removes previous snapshot-only CSS and the duplicated first-run CTA, calculates the audit chart maximum once per render, and disables period selection when historical analytics is unavailable. Limited isolated SQLite smoke test using the new aggregation SQL on schema-shaped in-memory tables passed cross-source/day deduplication, date bounds, separate audit attempts and empty-period behavior. This is not the actual migration-backed suite or performance benchmark. No 100x claim. Local build and browser QA remain pending.

### Fourth iteration — visual correction

Owner rejected the third iteration's developer-style presentation after confirming the production build passed at `fa06aa99adb71817a6fd49078ffafd2053f5aca9` (76 modules, Vite 1.26 s; not a runtime performance benchmark). Owner approved neutral palette, removing redundant breadcrumb, slider, verbose scope and default diagnostics. Replace Overview stylesheet rather than layer overrides. Separate empty first-use state from populated reports. Keep exact all-time metrics, optional analytics, readable dates, visible concise recorded-data scope, accessible metric definitions, chart pointer/keyboard inspection, and precise dossier/run navigation. Operations is linked directly; secondary disclosure preserves bounded run and action links and audit breakdown. No backend change, dependency or migration. Shared header title only on other surfaces; Overview owns its sticky single title. Updated browser assertions for empty/filled and reduced motion, not executed here. Reconsulted interface-design and better-layout entrypoints (partial output), prior Distill/Animate and design-law guidance. Actual rendered review, contrast/zoom/keyboard and full regression evidence remain pending. No visual acceptance or quantified performance claim. Ticket OPEN.

### Fifth iteration — minimal empty state and hidden preview

Owner requested simpler empty dashboard and direct /preview route. Serve the existing frontend index through the local-only app route, before static mount. The preview uses a contract-validated in-memory fixture with .example.test domains and explicitly fictional totals; it never invokes the Overview API, persists data, opens a real dossier or starts a run. Preview selections show a local read-only inspector; Exit preview returns to the actual workspace. No sidebar entry. The normal empty state shows one true count and one inline next action, not multiple empty metrics or a large centered container. Added bounded entry and arrow feedback with reduced-motion alternative; existing chart controls retained. Browser tests extended for preview, isolation and empty layout; not executed here. No performance claim. Keep OPEN.

### Sixth iteration — centered first use and collapsible shell

Owner approved the populated direction and requested centered empty content, a small meaningful addition, and an animated expandable sidebar. Centered discovery onboarding with the actual zero count, single CTA and short find/evidence/review workflow. Desktop grid transitions 256px to 72px; mobile keeps a compact accessible navigation row. Toggle and state persist locally, no server or database changes. Existing preview uses shared shell. Added browser assertions for toggle, persistence, width and mobile overflow. Tests, actual render and transition smoothness not run remotely. Keep OPEN pending local review.

### Seventh iteration — coordinated composition and interaction refinement

Owner approved the prior critique's direction. Primary: interface-design; complements: Impeccable Distill, Animate, Operate and Craft Floor, Better Layout/Typography/Motion, Charles design laws, accessibility and verification guidance. Retrieved original entrypoints/references; some excerpts truncated and remaining references not exhaustively reviewed. Launcher/context and independent render unavailable in connector session; PRODUCT.md absent at this revision. Implement chart/attention composition, remove repeated counts, disclosure for ranked records, domain and relative timestamp formatting, retained snapshot on refresh, first-use geometric diagram, and static Overview title to avoid overlay. Full-page captures start at scroll origin; live sticky sidebar preserved. Chart period changes use immediate accurate data and short opacity feedback rather than unverified interpolation. No backend change or dependencies. Tests updated, execution NOT RUN; browser and motion acceptance pending. Keep OPEN.

Follow-up: changed total/pending values receive 200ms feedback only when their actual value changes; reduced motion skips the spatial effect. Ranked rows distinguish qualification outcome from human disposition with semantic text and a restrained status treatment. Clarify the ranked list is not a complete review queue. Additional source and test assertions reviewed; runtime verification remains NOT RUN.

### Local development convenience and default landing

Owner requested npm run dev, a localhost URL, and default Overview. Add guarded Vite HMR on localhost:5173, targeting the unchanged loopback FastAPI backend at 127.0.0.1:8765. Separate terminals avoid lifecycle/process complexity; no new packages or automatic server startup. Production middleware unchanged. Bare root opens Overview; explicit view and legacy discovery query links preserved. Updated affected browser test entrypoints to explicitly select Discover; dev guard unit tests added. Build, actual proxy integration and browser tests NOT RUN in connector session. Keep OPEN.

### Single-command development launcher

Owner requested one terminal. Root and frontend npm run dev now supervise the existing Python backend and Vite, using the existing venv and dependencies, explicit port checks and HTTP readiness probes. Ctrl+C and service failure stop owned children; Windows cleanup targets the launched process tree only. No automatic initialization or migrations, no security policy changes. Backend code changes still require restarting. Windows runtime, HMR/proxy and shutdown verification pending; keep OPEN.

### Branding refinement

Owner requested SVG reconstruction of the supplied VSPH logo, removal of the small slogan, and symbol-only branding when the sidebar contracts. Added full and mark-only vector assets, shared-shell integration, favicon and browser assertions for both logo states. Lettering is a hand-drawn approximation adapted to navy for light backgrounds. No backend or dependency changes. Local visual and build verification pending.

### Icon and logo Unslop pass

Owner screenshot showed oversized logo and questioned Lucide. Source audit confirmed previous icons were handwritten paths (not Lucide; no icon dependency). Consulted Charles Unslop skill/signs, Impeccable Audit and Hue icon-kit guidance; choose scoped polish because palette, layout and functional content already approved in principle. Direction: quiet, precise research workspace; reserve emphasis for the discovery action and real evidence. Replace shell/Overview UI icon geometry with pinned upstream Tabler outline subset (MIT), reduce wordmark 154 to 116 CSS px, collapsed symbol 36 to 28, compact brand spacing, consistent icon sizes, remove dashed diagram connectors, replace generic onboarding headline with first-business task. Keep existing brand, animation and preview isolation. Added browser assertions. Other feature-local icons remain unchanged. Automated audit detector, post-change browser render and production build not executed in connector session; no numeric audit score claimed.

### Populated preview — second Unslop and Impeccable pass

Source/supplied screenshot review against Charles Unslop, tokens, Impeccable Audit, Distill and Craft Floor. Direction: precise research ledger; show actual business names and evidence, not a dashboard of decoration. Findings: ranked records hidden by a disclosure; repeated preview chrome; arbitrary chart ticks and ambiguous current partial day; equal bordered report boxes; footer update timestamp far from refresh; viewport breakpoints not accounting for sidebar. Changes: visible ranked section plus focus/scroll action, review disposition disclosure, single divided evidence/audit band, more dominant chart with nice integer ticks, partial-day label and pointer cancellation, compact header provenance/update, remove blanket report entrance animation, report-container breakpoints. Preserve all existing data, run links, actual empty state, Tabler branding, backend and preview isolation. Browser assertions extended for populated preview at 1440/1280/768/390/320 widths and ranked focus. The owner's latest populated screenshot predates this branch iteration; local app, automated detector and post-change render unavailable in connector session. No score or runtime acceptance claimed. Keep OPEN.

### Overview 2.0 — approved composition and tonal system

Implemented the two owner-approved proposals as a coordinated change on this branch. Reconsulted Impeccable Distill, Animate, Craft Floor and Charles Unslop guidance; prior screenshot/source audit informs implementation. One shared chart with discovery/audit modes, explicit partial-day geometry, four metrics, actionable bounded filters, unified opportunity/recent table, contextual inspector and local search/sort. Added batched ranked evidence projection to API/contract (no migration, optional for older responses), retaining real dossier/operations routes and read-only behavior. Added eight isolated preview scenarios and centralized VSPH tonal/semantic palette in DESIGN.md and scoped CSS. Tests extended for state scenarios, action routing, audit mode, evidence projection and preview isolation. No global review/gap query, no historical period-over-period comparisons outside the supplied API window, no external font or dependency. Chart period/mode updates use immediate geometry and bounded visual feedback, not speculative interpolation across different units. Automated skill detector, full build, Windows/browser render, contrast and performance profiling remain unverified in connector session; numeric performance targets are not results. Ticket remains OPEN.

Follow-up source review: action center controls expose their counts to assistive technology and reset local search when applying a targeted filter. Explicit null ranked evidence remains unknown rather than being silently filled from a separate recent snapshot. Failed-run filter has its own empty state. Browser assertions cover search reset, gap/approved filters and alphabetical sorting. Computed token contrast ratios recorded in DESIGN.md; no complete rendered accessibility certification. Local container cannot resolve GitHub; full repository build and browser checks remain pending.

### Filter interaction refinement

Owner reported window jumps when selecting All/Pending/Approved/Evidence gaps/Recent. Source inspection identified variable results height and explicit instant Action Center scroll. Implemented measured shared indicator, stable bounded table viewport and fixed columns, short interruptible content feedback, and intentional smooth section navigation with reduced-motion fallback. Added Playwright assertions for indicator geometry, constant result viewport height, document scroll stability and reduced-motion behavior. No new dependencies or backend changes. Browser motion capture and runtime tests pending; do not claim measured smoothness before local verification.

### Consistent gliding controls

Owner approved the opportunity filter and requested the same motion for the 7/30-day and Discovery/Audit selectors. Generalized the existing indicator into a typed shared control, also reused for recent/failed research. Preserve existing data and native pressed-state semantics; no dependency or backend change. Browser assertions now scope indicator geometry by group and cover period, metric, research and reduced motion. Source changes committed; runtime and rendered motion verification pending.

### PR handoff — 2026-12-14

Owner accepted the current visual direction and requested opening the implementation PR, with further nonessential visual polish deferred. Implementation head before this documentation update: `a1a52e03dd279966e003507fa48cc21f3c89d81b`. Upstream comparison: 24 commits ahead, 0 behind. Earlier local screenshots and builds cover intermediate revisions only; no successful full build, focused/full pytest, browser regression suite, final automated design/accessibility audit, or performance measurements are attested for this exact revision. Acceptance checkboxes remain unmarked pending evidence. No production authorization or live-source expansion. Status IN_REVIEW, not DONE; required verification and maintainer merge remain outstanding. R-002 follows the merged R-001 prerequisite.

### Coordinator status decision — 2026-12-14

At the coordinator's explicit request, implementation and visual refinement are considered complete for this ticket, with the status changed to DONE (on merge). This is a status-only decision, not evidence that outstanding technical checks passed or a waiver of the required verification gate. Upstream PR creation was denied to the connector; the maintainer must open and merge the PR. The R-002 merged prerequisite remains in effect. Historical IN_REVIEW notes above describe the earlier handoff.
