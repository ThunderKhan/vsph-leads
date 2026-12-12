# TCT-R-005 — Open a global contextual Ask AI drawer and retire standalone Assistant

- Milestone / track: TCT-R / Frontend redesign
- Status: OPEN (pending backlog integration and applicable prerequisites)
- Owner: Unassigned
- Blocked by: [TCT-R-001](TCT-R-001-overview-shell.md), [TCT-R-002](TCT-R-002-discover-workspace.md), [TCT-R-003](TCT-R-003-campaign-workspace.md), [TCT-R-004](TCT-R-004-knowledge-workspace.md), [TCT-R-006](TCT-R-006-operations-workspace.md) — final cross-page integration of real context seams
- Suggested parallel partner: None
- Shared-file writer: Required: serialized shared shell/route/context integration

Read [redesign contract](TCT-R-REDESIGN-CONTRACT.md), [workflow](README.md), [parallel rules](PARALLEL.md), [DESIGN](../../DESIGN.md), [ENGINEERING](../../ENGINEERING.md) and [AGENTS](../../AGENTS.md). These are binding; ticket-specific criteria add to the shared verification gate.

## Outcome

From every primary page an operator can open Ask AI on the right, ask about supported current context, review evidence-backed output or a typed draft, and close it without losing work. The standalone Assistant navigation is removed only after its supported functionality is reachable in the drawer.

## Design and user stories

- Header Ask AI action is persistent across five pages. Right drawer nonmodal on sufficiently wide desktop (preserve interaction with underlying content), accessible modal/full-height sheet on narrow, close/Escape/focus restore; do not cover mandatory confirmation. Keep conversation session in memory only and preserve it across page changes until cleared; no new retention/migration. Show current scope and allow explicit adjustment; never imply page/record context the API cannot resolve.
- Use existing assistant/turn contract and bounded deterministic lookup/explain/compare/draft. Current client supports message, explicit intent and company IDs, not arbitrary cross-page state; actual server scope is authority. Where campaign/knowledge/operations context not supported, expose page-specific suggested prompts only if honestly supported, use safe fallback or show unsupported; require separate approved additive contract for new capabilities. Natural-language intent mapping may use a bounded existing supported mechanism or ask clarification; no hidden model calls. Do not invent generated AI responses or claim provider configured.
- Present user and assistant turns, citations linking to correct stored entities, facts vs inference vs unknowns, provider/unsupported/ambiguous errors, retry and pending/cancel semantics. Typed draft handoff to existing skill/campaign preview; human reviews effective constraints and confirms in established workflow. If contract cannot hand off, show draft safely and mark capability limitation; no silent launch, approval, budget change, provider mutation or outreach.
- Preserve all supported previous Assistant behaviors including explicit intent fallback; no unsupported agent tools, raw HTML, secrets, hidden reasoning or arbitrary execution. Legacy `?view=assistant` compatibility redirects/mapping opens drawer on a valid page without history loops; remove nav item once replacement verified.
- Global context includes selected company IDs/query on Discover and campaign IDs where supported, clear visible scoping; ignore stale response on changed/cleared context or label original scope. Closing drawer doesn't cancel durable runs. Core workflows work if AI unavailable/closed.

## Write boundary

- `frontend/src/features/assistant/**`, `frontend/src/overview/WorkspaceApp.tsx`, shared shell styles/context seam and minimal page-local context registration with owner coordination; `tests/features/assistant/**` and cross-page browser integration tests.
- Reuse TCT-021 assistant, TCT-008 draft and TCT-018 confirmation contracts. No backend expansion unless separately authorized; preserve server-side security, no migration/new model/new provider. Never pass unrestricted page contents to model.

## Acceptance and verification

- [ ] Ask AI open/close from all five pages with context visibly scoped, keyboard and reduced motion; preserves filters, business selection/scroll, campaign wizard and knowledge/operations state. Narrow drawer does not obscure confirmation; close restores focus; rapid toggle safe.
- [ ] Actual existing lookup/explain/compare/draft capabilities exercised with synthetic fixtures; safe citations and source scoping; unsupported/ambiguous, stale/cross-company, provider unavailable, injection and malformed response handled; no fabricated answer or unapproved transmission.
- [ ] Valid supported draft can reach existing typed preview when contract permits; preview does not start work, confirmation remains explicit/server enforced, duplicate/retry cannot launch twice. If unsupported, blocked state explains why; AI off core flows pass.
- [ ] Standalone Assistant primary nav removed; legacy URL/history works; all former supported actions still reachable, no dead button. Drawer session ephemeral, clear/close semantics tested, no cross-scope response leak.
- [ ] Integrated five-page journey: Overview → Discover → inspect/compare/review → campaign draft/confirm/run → knowledge version → operations → Ask AI; all with isolated fixtures, no live calls. Before/after screenshots including drawer on multiple pages, keyboard, error and narrow; compare all shared consumers. Record integrated redesign review separately from production TCT-025.

## Skill routes and recovery

[interface-design](../../.agents/skills/05-ui-ux/interface-design/SKILL.md), [better-layout](../../.agents/skills/03-typography-color/better-layout/SKILL.md), [better-ui](../../.agents/skills/05-ui-ux/better-ui/SKILL.md), [better-motion](../../.agents/skills/04-motion/better-motion/SKILL.md), [emil-design-eng](../../.agents/skills/04-motion/emil-design-eng/SKILL.md), [review-animations](../../.agents/skills/04-motion/review-animations/SKILL.md), [animation-performance](../../.agents/skills/04-motion/animation-performance/SKILL.md), [better-accessibility](../../.agents/skills/16-accessibility/better-accessibility/SKILL.md), [composition-patterns](../../.agents/skills/06-frontend/composition-patterns/SKILL.md), [react-state-management](../../.agents/skills/06-frontend/react-state-management/SKILL.md), [react-best-practices](../../.agents/skills/06-frontend/react-best-practices/SKILL.md), [e2e-testing-patterns](../../.agents/skills/10-testing/e2e-testing-patterns/SKILL.md), [playwright](../../.agents/skills/10-testing/playwright/SKILL.md), [code-review](../../.agents/skills/12-code-review/code-review/SKILL.md), [spec-to-code-compliance](../../.agents/skills/12-code-review/spec-to-code-compliance/SKILL.md), [verification-before-completion](../../.agents/skills/09-engineering/verification-before-completion/SKILL.md). Read exact files and applicable references before the relevant phase. Use the shared contract's recovery loop whenever stuck; reopen the ticket, design/engineering source and actual public contract before changing direction. Log actual skills read and applied. No automatic tool installation or external service use.

## Evidence and handoff

Pending: owner, branch/base, exact tested SHA, source and visual baseline, implementation, tests, visual review, skills/references used and human acceptance. No checks run and no completion claimed. Record PASS/FAIL/BLOCKED/NOT RUN and evidence in the single implementation PR. Use rollback described above and shared contract; DONE (on merge) only after required evidence and acceptance.

## Detailed visual acceptance

- [ ] Read and implement the applicable screen contract, shared layout, state/motion matrix and visual finish gates in [TCT-R-UI-UX-SPEC.md](TCT-R-UI-UX-SPEC.md); attach the required before/after review packet, actual findings and recapture evidence. Record missing checks honestly; visual approval is not implied by a passing build.

## Supplemental skill-derived acceptance

Focused references: [charles-ux-animation](../../.agents/skills/04-motion/charles-ux-animation/SKILL.md), [state-machine](../../.agents/skills/05-ui-ux/state-machine/SKILL.md), [narrow-react-prop-types](../../.agents/skills/06-frontend/narrow-react-prop-types/SKILL.md), [web-design-guidelines](../../.agents/skills/05-ui-ux/web-design-guidelines/SKILL.md), [screen-reader-testing](../../.agents/skills/16-accessibility/screen-reader-testing/SKILL.md), [webapp-testing](../../.agents/skills/10-testing/webapp-testing/SKILL.md). Read the original files when working on the relevant concern; follow [section 8 of the UI/UX specification](TCT-R-UI-UX-SPEC.md#8-supplemental-skill-derived-quality-requirements-catalog-review). Reuse the existing test and review packet, no new PR or framework.

- [ ] Drawer transition reverses promptly mid-flight, reduced motion preserves all function, keyboard focus returns to trigger; desktop nonmodal and narrow modal semantics are truthful. Enumerate real turn states and scope changes, hold pending in test fixture, no widened demo props or false optimistic answer. Test accessible name, input and dynamic status announcement, citation link, context isolation, existing draft preview and no auto-launch; never put private chat text or credentials in URLs.
