# TCT-R-003 — Create and monitor research campaigns through a guided workspace

- Milestone / track: TCT-R / Frontend redesign
- Status: OPEN (pending backlog integration and applicable prerequisites)
- Owner: Unassigned
- Blocked by: [TCT-R-001](TCT-R-001-overview-shell.md)
- Suggested parallel partner: Another feature-local TCT-R slice after R-001, subject to overlap check
- Shared-file writer: Feature-local; coordinate if shared navigation handoff changes

Read [redesign contract](TCT-R-REDESIGN-CONTRACT.md), [workflow](README.md), [parallel rules](PARALLEL.md), [DESIGN](../../DESIGN.md), [ENGINEERING](../../ENGINEERING.md) and [AGENTS](../../AGENTS.md). These are binding; ticket-specific criteria add to the shared verification gate.

## Outcome

An operator can find an existing campaign or create a draft, preview its frozen plan, confirm launch and inspect actual durable execution in a compact research management interface.

## Design and user stories

- Campaign index first, not sprawling form: primary New campaign, filters for drafts/running/terminal where supported; distinguish reusable drafts/revisions from execution runs. Show target industry/location, real status, timestamp, actual counters and last outcome; selected run opens monitor. Empty state explains next action.
- Wizard (Target → Research strategy → Limits → Review & launch). Keep campaign name/query/city/industry, candidate/qualified target, source request cap, audit/browser/contacts/adaptive configuration, per-campaign and per-candidate limits, deadlines, exact provider/source controls; use progressive disclosure and clear labels, preserve existing values and validators. Never invent a preset with changed budget; optional presets must map to exact existing limits and show effective values. Back/next retain valid edits, invalid step errors announced; save/preview/launch distinct actions.
- Review effective frozen plan including source, model/provider if supported, all resource bounds, candidate and deadline semantics, explicit confirm. Launch stays server revalidated; do not auto-confirm. Monitor stage counts, persisted events, actual status, usage and stop reason. Only display percent when denominator is meaningful and fixed; candidate processed is not qualified target. Show queued/running/recoverable/cancelling/partial/cancelled/failed/complete, reconnect and existing cancellation/recovery. Link businesses to Discover with correct section; preserve source recorded-only and mock-only capability.
- Reference Linear projects (organized list) and GitHub Actions (execution stages); use actual application terms, no fictional run state.

## Write boundary

- `frontend/src/campaign-journey/**`, `tests/features/campaign-journey/**`; existing campaign API/read services read-only unless narrow contract defect explicitly approved. Existing `WorkspaceApp` handoff from Discover skill and URL campaign selection preserved.
- No backend scheduler rewrite, provider changes, new campaign execution, budget expansion, live requests, automatic launch or unrelated redesign.

## Acceptance and verification

- [ ] Create, preview, save and load valid draft/revision; go back/forward through wizard retaining values; invalid/foreign payload, missing capabilities, stale revision and limit errors handled with actionable messages.
- [ ] No mutation before explicit action; confirm frozen plan launches once through existing API, including double-submit/retry guard; current synthetic-only restriction and all request caps/deadlines remain enforced.
- [ ] List and monitor actual queued/running/terminal/recoverable statuses, counters and events from fixture; cancellation and reconnect/recovery preserve data and no invented percentage. Draft counts not mixed with run counts.
- [ ] Discover handoff and run-to-company link work, long names and narrow viewport retain confirmation access; keyboard/accessible error/focus and reduced-motion; screenshots index/wizard/preview/run/error.
- [ ] Existing campaign budget, public contract, worker and browser tests pass with common gate; no changes to canonical budget/policy/scoring.

## Skill routes and recovery

[interface-design](../../.agents/skills/05-ui-ux/interface-design/SKILL.md), [impeccable](../../.agents/skills/02-anti-slop/impeccable/SKILL.md), [better-layout](../../.agents/skills/03-typography-color/better-layout/SKILL.md), [better-ui](../../.agents/skills/05-ui-ux/better-ui/SKILL.md), [better-motion](../../.agents/skills/04-motion/better-motion/SKILL.md), [review-animations](../../.agents/skills/04-motion/review-animations/SKILL.md), [better-accessibility](../../.agents/skills/16-accessibility/better-accessibility/SKILL.md), [react-state-management](../../.agents/skills/06-frontend/react-state-management/SKILL.md), [composition-patterns](../../.agents/skills/06-frontend/composition-patterns/SKILL.md), [tdd](../../.agents/skills/10-testing/tdd/SKILL.md), [e2e-testing-patterns](../../.agents/skills/10-testing/e2e-testing-patterns/SKILL.md), [playwright](../../.agents/skills/10-testing/playwright/SKILL.md), [verification-before-completion](../../.agents/skills/09-engineering/verification-before-completion/SKILL.md). Read exact files and applicable references before the relevant phase. Use the shared contract's recovery loop whenever stuck; reopen the ticket, design/engineering source and actual public contract before changing direction. Log actual skills read and applied. No automatic tool installation or external service use.

## Evidence and handoff

Pending: owner, branch/base, exact tested SHA, source and visual baseline, implementation, tests, visual review, skills/references used and human acceptance. No checks run and no completion claimed. Record PASS/FAIL/BLOCKED/NOT RUN and evidence in the single implementation PR. Use rollback described above and shared contract; DONE (on merge) only after required evidence and acceptance.

## Detailed visual acceptance

- [ ] Read and implement the applicable screen contract, shared layout, state/motion matrix and visual finish gates in [TCT-R-UI-UX-SPEC.md](TCT-R-UI-UX-SPEC.md); attach the required before/after review packet, actual findings and recapture evidence. Record missing checks honestly; visual approval is not implied by a passing build.

## Supplemental skill-derived acceptance

Focused references: [charles-design-laws](../../.agents/skills/05-ui-ux/charles-design-laws/SKILL.md), [charles-design-tips](../../.agents/skills/05-ui-ux/charles-design-tips/SKILL.md), [state-machine](../../.agents/skills/05-ui-ux/state-machine/SKILL.md), [charles-ux-animation](../../.agents/skills/04-motion/charles-ux-animation/SKILL.md), [webapp-testing](../../.agents/skills/10-testing/webapp-testing/SKILL.md), [web-design-guidelines](../../.agents/skills/05-ui-ux/web-design-guidelines/SKILL.md), [screen-reader-testing](../../.agents/skills/16-accessibility/screen-reader-testing/SKILL.md). Read the original files when working on the relevant concern; follow [section 8 of the UI/UX specification](TCT-R-UI-UX-SPEC.md#8-supplemental-skill-derived-quality-requirements-catalog-review). Reuse the existing test and review packet, no new PR or framework.

- [ ] Design-law review of wizard: group only related decisions, preserve actual fields when moving back/next, present current step and effective frozen settings; no unsafe implicit default. Focus first invalid field; announce preview/launch/run outcomes without equating request acceptance to completion. Test all reachable draft/monitor states and duplicate submission with real fixtures; verify numeric table alignment, visible confirmation, safe cancellation placement and keyboard/reader flow.
