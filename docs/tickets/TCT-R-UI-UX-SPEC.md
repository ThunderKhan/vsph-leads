# TCT-R — UI/UX specification and visual finish protocol

Status: Proposed for coordinator review; extends [redesign contract](TCT-R-REDESIGN-CONTRACT.md) and six TCT-R records. Planning only. Existing [DESIGN.md](../../DESIGN.md), [ENGINEERING.md](../../ENGINEERING.md), [AGENTS.md](../../AGENTS.md), actual contracts and approved scope remain authoritative. No rebranding, new provider, live discovery, dependency, script execution, migration or deployment is authorized. The previous UI is an anti-reference for composition, not for product truth.

## 1. Impeccable design direction

**Visitor mode: Operate** for all five application pages and the global drawer; Read for documentation. The user is a business-development operator or manager working at a desktop, sometimes on a constrained laptop. They must be able to discover, inspect and qualify businesses, reuse a research strategy, manage knowledge and resolve operational problems. Calm, precise, research-oriented; not a marketing landing page.

**Visual authority:** established VSPH identity. Keep Inter/Arial, navy/core blue/light blue/grey/white/black, exact CTA styles, existing named tokens and prescribed spacing/sidebar/header. Replace the screen compositions, not the brand. A generic skill suggestion to replace DESIGN.md, generate a new visual world, use a different font, install a UI kit or introduce a new theme does not apply. If existing brand tokens fail measured contrast, flag the conflict and seek approved correction within the system.

**Product-specific signature:** the evidence-backed business dossier: identity → observation → evidence → service fit → human decision. This manifests in Discover result rows, dossier evidence references, Overview opportunity links, campaign results and contextual Ask AI citations. Make the distinction between recorded observations, inference, uncertainty and human judgment visible. No sales probability claims.

**Rejected defaults:** equal icon-card grids instead of task-based composition; generic hero metric template instead of a discovery report with actual coverage and records; giant round cards/nested cards instead of aligned sections; an AI chatbot landing page instead of a contextual tool; map/geocoding; raw technical forms as normal entry; empty decorative charts; ornamental eyebrows above titles, one-sided colored borders, gradients, glass, fake sparklines, emoji as application icons, page-load choreography and filler copy. Use real SVG/icon primitives already available, or simple authored consistent-stroke SVG if needed; no icon dependency without approval.

The user has supplied the five-page direction and expressly fixed the design system. No randomized visual-world selection or concept tournament is required for this documentation. For any genuinely unresolved material composition, present two distinct structural options with tradeoffs before building and document owner selection; do not reopen settled decisions.

## 2. Shared layout contract

The following dimensions are proposed implementation starting points, not replacements for DESIGN.md or evidence of an existing rendered layout. Confirm actual available space, computed values, font loading and long data; use project's tokens and responsive behavior. Resolve conflicts with DESIGN first.

| Element | Proposed specification |
| --- | --- |
| Desktop sidebar | 256px expanded, white, subtle prescribed border; optional 64px collapsed rail with accessible names/tooltips |
| Global header | White, sticky, approx. 64px minimum, 24px horizontal padding; page context left; Ask AI right (R-005) |
| Main area | Full width, grey canvas, 24px padding per DESIGN; 16/24px content gaps |
| Density | Compact data controls and rows; 40px desktop target where practical; 44px touch target recommended; avoid rigid heights with wrapping |
| Type | Inter; semantic fixed rem scale, e.g. 12px metadata, 14px labels/body on desktop, 16px section/control emphasis, 20px section title, 24–28px page title, 32–40px main discovery number where warranted; 16px mobile input/body where applicable |
| Type treatment | Navy headings, prescribed secondary tint, weight/spacing before bigger type; tabular numbers; balanced short headings; readable prose measure ~65–75ch when appropriate; truncation with accessible full value |
| Surfaces | DESIGN.md md radii, restrained border/shadow no greater than shadow-sm; don't add decorative nested cards or mix elevations |
| Controls | One primary action per task/view; secondary ghost and red-on-white destructive styles per DESIGN; persistent labels, readable focus and accurate disabled reason |
| Overflow | Use min-width:0/minmax(0,1fr), bounded panels; native scrollbar unless justified; sticky controls never conceal focused content; popovers escape clipping |
| Responsive | Full shell at ample width; collapse navigation when content requires; tablet reduces columns, narrow stacks flows with back restoring state. Test 1440×900, 1280×720, 768, 375, 320 CSS px and 200% zoom. Exact breakpoint chosen by content, not arbitrary device labels |
| Ask AI panel | Right side; proposed 360–400px on wide desktop; avoid squeezing dossier below readable width, switch to overlay/sheet when needed; no horizontal page overflow |

Use spacing as grouping: related controls close together, more room between sections; align common edges. Use existing native semantics and shared components rather than building a parallel UI kit. Every icon-only action has an accessible action name. Statuses pair text with another cue; measure actual contrast (normal text 4.5:1, large text and meaningful non-text controls 3:1 where applicable). A11y exceptions require actual criterion analysis, not guesswork.

## 3. Screen specifications

Wireframes are region maps, not screenshots or pixel-perfect approved comps. All labels represent existing or proposed supported interactions. Conditional sections are omitted or clearly unavailable when data/contracts are absent.

### R-001 — Overview: discovery report

Primary question: how many distinct businesses have been discovered/stored, how much is investigated, and where is the next reviewable opportunity? Primary action: Open Discover.

```text
┌─ Sidebar ─┬─ Overview / workspace ──────────────────── Ask AI* ┐
│ Overview  │ Overview                                Open Discover│
│ Discover  │ Discovery snapshot · scope / timestamp              │
│ Campaigns │ Distinct businesses (dominant) | Coverage summary   │
│ Knowledge │ Actual trend if supported / audited vs not captured │
│ Operations│ Priority opportunities | Recent businesses          │
│            │ Research activity / next actions                    │
└────────────┴─────────────────────────────────────────────────────┘
* After R-005; preserve existing Assistant access meanwhile.
```

- The top report groups the main distinct count with meaningful coverage, not a decorative hero tile. Secondary values separate distinct business counts, audit attempts, assessed opportunities and pending human review. Use actual timestamps and scope. No period switch without supported historical counts.
- Priority opportunity rows show actual score interval, business, supported outcome and separate human disposition. Recent businesses open dossier. Research activity uses compact actual run summaries; system health is primarily Operations.
- Industry, location, service distribution and contacts are optional only with authoritative aggregate coverage. If available, use sorted directly labelled bars/tables, disclose denominator/unknown category; if not, omit or indicate unavailable. Never extrapolate bounded recent records.
- First use: retain real zero for known total; actionable next step to Discover. Read failure: do not render zero for missing response; retry. Preserve prior snapshot with as-of/stale label when appropriate.
- Finish proof: with empty and populated fixtures, a reviewer can identify total and start discovery in seconds; clicking recent/priority item opens correct business; no invented values.

### R-002 — Discover: list + evidence workspace

Primary task: find businesses and inspect one without losing search context. Primary action depends on mode: Search stored businesses or Preview research. No map.

```text
┌─ Nav ─┬─ Discover ─────────────────────────────────── Ask AI* ┐
│        │ [Stored intelligence | New research]                 │
│        │ [Search businesses / research query........] [Action]│
│        │ Early-stage startups | Software firms | Dental clinics│
│        │ Small businesses | More   (target templates)          │
│        │ Location | Industry | Website status | Sort           │
│        ├─ Results (actual count) ─┬─ Intelligence canvas ─────┤
│        │ Business identity       │ Name / identity / site     │
│        │ Industry · location     │ Overview Audit Evidence    │
│        │ Fit interval / state    │ Contacts History ...       │
│        │ ...                      │ Observation → evidence     │
│        │ Compare / pagination    │ → service fit → review      │
└────────┴─────────────────────────┴─────────────────────────────┘
```

- Sticky search, templates and filters; template chips horizontally scroll or wrap without hiding keyboard path. Categories configure target drafts, not arbitrary executable skills. Explicit source mode and capability labels remain visible. Supported research skills remain accessible through a distinct labelled launcher.
- Results rail approx. 320–400px where room exists (about one third of workspace); flexible detail canvas minimum readable width. Selected row has clear state using approved tokens plus semantic selection. Rows prioritize identity, industry/location if known, site resolution, supported fit/coverage, review status. No fabricated logos or facts.
- No selection: useful summary of matching scope or next action. Selected: real dossier with all existing sections, evidence links, provenance, dates, uncertainty and review/export. Multi-select: comparison in canvas, not modal if avoidable. No fake score, no invented contact.
- On narrow view list becomes first screen, selecting opens detail, Back restores query/filter/sort/pagination/scroll/focus. Error/retry, stale prior results, partial runs and unavailable source are distinct. Template selection must not start calls. A real research draft opens effective plan preview and explicit confirmation. Existing synthetic-only source accepts recorded inputs only; unsupported real categories are honestly blocked rather than replayed under false names.
- Finish proof: search → select → inspect evidence → compare → return preserves context; unsupported live request is clearly blocked; use real synthetic fixtures and verify no external call on selection/filter/preview.

### R-003 — Campaigns: research management

Primary task: organize and launch a bounded research assignment and understand its actual progress. Primary action: New campaign.

```text
Campaigns                                     [New campaign]
All | Drafts | Running | Completed   (available actual states)
Campaign name    Target scope    State    Last activity    Action
Selected run: status / real counts / stages / events / stop reason
New campaign: Target → Research strategy → Limits → Review & launch
```

- First viewport is a useful draft/run list, not a configuration wall. Draft revision and run identity/status are distinct. Filters reflect available data; no status pretending to be a draft state.
- Wizard steps group related decisions; back/next retains input. Advanced exact request caps, deadlines, provider and per-candidate limits remain inspectable. Review frozen effective plan; action names Preview campaign, Save draft, Confirm and launch according to actual operation. No hidden launch on wizard step.
- Run monitor uses real persisted stage/status/counters; progress determinate only with known denominator. Show recoverable, queued, running, cancellation, partial/error and terminal states with stop reason/retry path where supported.
- Finish proof: user can create/preview/save/launch a synthetic draft through current confirmation; duplicate clicks/reconnect do not create invented progress or bypass existing policy. Existing budgets and frozen revisions preserved.

### R-004 — Knowledge: structured document workspace

Primary task: read and propose changes to approved business intelligence rules.

```text
Knowledge
Library                       Service catalog [current version]
  Service catalog             Readable structured content
  Targeting rules             Services / fields / evidence signals
  Exclusion rules             [Propose version]
  Qualification rules         Version history / pending approval
  Version history             Review changes / effect / approve
```

- Internal navigation and readable document-like editor inspired by Notion, no full Notion cloning. Show approved status/version at content heading. Preserve actual supported schema fields and unknown values or block unsupported editing explicitly.
- Use typed controls and human-readable labels; JSON remains optional expert representation, not required for ordinary editing. Proposed/approved history distinct; effect preview labelled with actual scope. Approval confirmation names version and effect; no autosave approval.
- Finish proof: all four accepted kinds round-trip under existing schemas; invalid input, prior versions and approval semantics preserved; no invented rule fields.

### R-005 — Global Ask AI

Primary task: ask a bounded contextual question, inspect supported evidence or prepare a research draft without leaving current work.

```text
Current page stays available           ┌─ Ask AI ──────── [Close] ┐
                                       │ Context: selected entity│
                                       │ Supported suggestions   │
                                       │ User / assistant turns  │
                                       │ Facts / inference /     │
                                       │ unknowns + citations    │
                                       │ Draft → Preview         │
                                       │ [Message.........][Send]│
                                       └─────────────────────────┘
```

- Persistent top-right trigger across all five routes; nonmodal desktop drawer, modal narrow sheet when content would no longer fit; maintain focus, underlying workspace and ephemeral chat session. Header context shows exact scope and capability, clear context action where supported. Only real supported intent and entity scope; current API is bounded, not a general page-aware autonomous agent. Do not claim knowledge/operations context if unsupported.
- Pending, ambiguous, unsupported, provider-unavailable, stale response and error/retry states explicit; citations link to correct stored evidence. Composer accessible; Enter behavior documented, multiline input supported where appropriate. No hidden model calls, launch or mutation. Existing explicit intent fallback remains.
- Finish proof: open/close rapidly from each page, navigate with preserved page state, confirm context isolation, follow a citation, and draft without launch; AI disabled does not block core flows. Legacy assistant route remains compatible, nav removed only after verified replacement.

### R-006 — Operations: administration

Primary task: understand health and perform a specific supported management action. No generic analytics hero or false system controls.

```text
Operations
General | Providers | Workers | Schedules | Storage | Diagnostics
Current section: actual status / timestamp / next action
Relevant settings rows / forms / histories
Backup and staged restore actions only in Storage
```

- Show actual database, worker and provider states; stopped/stale/unverified are not healthy. Use actionable error and retry, reveal diagnostic detail safely.
- Providers: existing masked credential settings and explicit preflight only; no unsupported provider/worker button. Schedules: real campaign revision, recurrence/timezone/missed policy, actual next/last due and outcome; use selector if supported, no invented history. Storage: backup result and staged validated restore confirmation; active replacement disabled. No path bypass, new OS actions or altered safety.
- Finish proof: synthetic local schedule and backup/restore fixture demonstrates actual metadata, scope and confirmation; TCT-024 remediation behavior remains intact.

## 4. Interaction and state matrix

| Surface | Empty / initial | Loading / pending | Error / blocked | Success / continuity |
| --- | --- | --- | --- | --- |
| Overview | Known zero + Open Discover | Layout-stable skeleton, labelled snapshot fetch | Unavailable, retry; prior stale if available | Real count and linked records, as-of |
| Discover | No records vs no matches vs unsupported mode | Stable list/detail, real query or run state | Retain last valid scoped data, reason and recovery | Selected dossier, preserved filter/scroll/focus |
| Campaigns | No draft/run, New campaign | Validating/previewing/saving/launching distinct | Field errors or actual stop reason; preserve draft | Durable run ID and persisted stages |
| Knowledge | No approved version; propose | Reading or proposing/approving explicitly | Field errors, approval conflict or unsupported schema | Actual version and status; history preserved |
| Ask AI | Context and supported prompts | Pending real turn; preserve composer context | Unsupported/ambiguous/provider unavailable/cross-scope protection | Cited result or validated draft; no auto-launch |
| Operations | No schedules/config; actionable | Status check or explicit operation in flight | Actual health/backup/restore/provider failure; retry safely | Actual result, timestamps, safe confirmation |

All states use semantic labels and live regions as relevant. Do not add a fake universal success toast for server failures or make loaders appear for synchronous operations. No critical action available only on hover. Preserve previous valid response only if labelled and scoped correctly.

### Microinteraction motion thesis

Focal moment: selecting a business reveals its dossier alongside the still-visible result set; continuity, not spectacle. Secondary authored moment: global Ask AI enters from the right and returns focus to its trigger. Routine operations are immediate.

| Interaction | Implementation / quality target |
| --- | --- |
| Button | Enabled pointer press subtle 0.96 scale/150ms where useful; hover token transition 100–150ms; disabled never scales; keyboard immediate |
| Result selection / tabs | Immediate semantic selection; optional short background/indicator transition (0–150ms; indicator ~150–200ms). Preserve list scroll and selected identity |
| Menus/popovers | Anchored origin; 150–250ms only when helpful, shorter exit; frequent menu may open immediately; no clipping |
| Drawer / modal | 350–450ms ease-out proposed for large surfaces, shorter exit, interruptible; correct nonmodal/modal focus, no reflow thrash |
| Copy/save/validation | Feedback only when actual action succeeds; icon/text update, optional short fade; errors persistent and announced |
| Loading/progress | Layout-stable placeholders only when useful; event-driven actual progress; no counter animation that invents values |
| Reduced motion | No spatial/scale movement; instant/fade feedback, text/icon remains; no decorative autoplay |

Use CSS transitions with explicit properties; transform/opacity preferred. Avoid transition-all, page stagger, gratuitous blur, bounce, decorative gradients, layout-property animation and speculative will-change. Existing consistent project timing wins; document adjustments with measured reason. Test rapid reversals, keyboard path, touch/no-hover, slow motion inspection and low-resource browser performance. No new motion library required.

## 5. UX writing and resilience

Read existing terminology and [glossary](../GLOSSARY.md). Use sentence case unless incumbent convention differs; consistent nouns (business, opportunity, campaign, run, knowledge version), verb-first actions and persistent labels. Show one fact, next action, then necessary context. Avoid jargon where a user-facing term is accurate; keep exact technical value in advanced details when needed. Examples (adapt to actual server state):

| Situation | Suggested copy |
| --- | --- |
| Empty Overview | No businesses stored yet. Open Discover to inspect an approved recorded source or stored records. |
| Stored search no match | No matching businesses. Change the query or clear filters. |
| Source unavailable | Live discovery is not available in this workspace. Choose an approved recorded source. |
| Evidence missing | No captured audit evidence. Website health is unknown. |
| Campaign queued | Campaign queued. Waiting for a local worker. |
| Assistant unavailable | The requested assistant capability is unavailable. You can still use the workspace controls. |
| Restore confirmation | Validate and stage restore copy. The active database will not be replaced. |

Test long business/domain/path names, non-ASCII text, large numeric values, empty lists, pagination, slow/failed requests, malformed/foreign responses, repeated submission, stale context, 200% zoom and narrow screens. Do not claim full localization or accessibility compliance merely from these checks. Use logical layout where applicable; don't introduce a translation framework. Use native semantics, labelled inputs, visible focus, escape and appropriate focus restoration, real status announcements, safe data rendering and no secret exposure.

## 6. Impeccable-based implementation and finish gates

This is a specification, not a completed Impeccable critique or visual build. No design detector, launcher, screenshot capture, hosted service, independent reviewer or executable vendor script was run for this docs task. The repo prohibits unapproved script installs/execution. Use checked-in project verification; if an authorized vetted Impeccable tool is available, use its appropriate workflow and disclose tool limits. Never counterfeit a score or disposition. Read craft-floor immediately before actual UI edits; this specification references it as a future implementation requirement, not a completed build gate.

| Phase | Required output | Reference |
| --- | --- | --- |
| Shape | Confirm user/task/outcome, visual authority, region map, states, constraints | [shape](../../.agents/skills/02-anti-slop/impeccable/reference/shape.md), [new-work](../../.agents/skills/02-anti-slop/impeccable/reference/new-work.md), [operate](../../.agents/skills/02-anti-slop/impeccable/reference/operate.md) |
| Baseline | Exact revision, actual before screenshots with same fixture/viewport, inventory of components and tokens, task path and failure cases | [interface-design](../../.agents/skills/05-ui-ux/interface-design/SKILL.md), [anti-ui-slop operate](../../.agents/skills/02-anti-slop/anti-ui-slop/reference/operate.md) |
| Build | Scope-local working primary flow, approved tokens, real data, all relevant states, accessible responsive layout | [craft-floor](../../.agents/skills/02-anti-slop/impeccable/reference/craft-floor.md), [better-layout](../../.agents/skills/03-typography-color/better-layout/SKILL.md), [better-ui](../../.agents/skills/05-ui-ux/better-ui/SKILL.md) |
| Refine | Remove clutter; improve copy, type, alignment, controls and empty states; fix root causes at shared seam only if needed | [distill](../../.agents/skills/02-anti-slop/impeccable/reference/distill.md), [polish](../../.agents/skills/02-anti-slop/impeccable/reference/polish.md), [clarify](../../.agents/skills/02-anti-slop/impeccable/reference/clarify.md), [better-writing](../../.agents/skills/21-product/better-writing/SKILL.md), [onboard](../../.agents/skills/02-anti-slop/impeccable/reference/onboard.md) |
| Harden | Realistic extreme inputs, viewport matrix, keyboard, reduced motion and failure cases | [harden](../../.agents/skills/02-anti-slop/impeccable/reference/harden.md), [adapt](../../.agents/skills/02-anti-slop/impeccable/reference/adapt.md), [animate](../../.agents/skills/02-anti-slop/impeccable/reference/animate.md), [better-accessibility](../../.agents/skills/16-accessibility/better-accessibility/SKILL.md) |
| Critique | Task-focused review of cognitive load, hierarchy, consistency, interaction, error recovery, accessibility and evidence; separate technical and design findings | [critique](../../.agents/skills/02-anti-slop/impeccable/reference/critique.md), [critique rubric](../../.agents/skills/02-anti-slop/impeccable/reference/critique-rubric.md), [better-interface](../../.agents/skills/05-ui-ux/better-interface/SKILL.md), [interface-review](../../.agents/skills/05-ui-ux/interface-review/SKILL.md) |
| Verify | Actual rendered after screenshots at matching states/sizes, working paths, fresh regression checks and scoped diff; fix and recapture | [verification-before-completion](../../.agents/skills/09-engineering/verification-before-completion/SKILL.md), [playwright](../../.agents/skills/10-testing/playwright/SKILL.md), shared contract |

### Review packet and acceptance

Before claiming ticket ready for review, provide:
- Original request, accepted ticket and this specification, exact commit, actual reference/region map, representative fixture, before/after screenshots (not thumbnails alone), screenshots of important failure/empty states and narrow layouts. Inspect settled captures with fonts loaded and without sensitive data.
- Check primary task and one main CTA recognizable; proximity grouping, no unnecessary nesting, actual typography and computed alignment, contrast, focus, keyboard flow, long content, status truth, performance and motion. Show no fake controls. Use actual measurements/evidence, not a subjective numeric multiplier.
- Cognitive load: minimize extraneous choices and memory bridges through context, grouped decisions and progressive disclosure. Use the Impeccable rubric as a heuristic, not an absolute scientific count cap; dense legitimate comparison and safety details must remain reachable.
- Rank real findings by impact: blocking wrong data/actions, safety or inaccessibility first; then serious task obstruction, consistency and polish. Include observed state, viewport, evidence, expected requirement, root cause, proposed fix, severity and changed/pre-existing classification. Fix material issues in a batch; recapture same states and reassess. No unverified visual pass.
- If an authorized separate finish reviewer is available, send a fresh review packet; if not, disclose self-review and pending human review. If using actual Impeccable finish workflow, follow its documented recapture/rebuild/fix/ship disposition at its actual scope; do not invent a ship verdict. A missing screenshot is not passing evidence. No additional vendor script, agent orchestration, external transfer or deployment without approval.
- Record each criterion PASS/FAIL/BLOCKED/NOT RUN with evidence. Existing full regression suite and coordinator acceptance required; no open material finding may be silently waived. Do not claim independent review from an agent self-check. Preserve DESIGN.md and document any approved durable extension through existing project docs, not an unauthorized rewrite.

## 7. Source review and limits

Source guidance inspected from repository at documentation baseline `efc4da123352a3827f3d08bde59f6532fa32ee16`: Impeccable 4.10.0 entrypoint and selected portions of new-work, shape, operate, craft-floor, critique/rubric, polish, harden, clarify, adapt, animate, onboard and distill; complementary better-interface, better-layout, better-ui, better-writing, anti-ui-slop and prior skill reading. This is a synthesis of applicable guidance, not execution of those tools or a claim to have manually read every nested reference end-to-end. Before coding, reopen complete relevant files and their applicable references; do not rely on this synthesis in place of exact instructions. The page region maps, proposed dimensions, state/copy examples and finish packet are project-specific design decisions for owner review; no existing backend capability is inferred beyond inspected contracts. No actual browser run or visual critique verdict has occurred.

All six existing tickets inherit this specification. No seventh implementation ticket is created.
