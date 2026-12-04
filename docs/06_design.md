# VSPH Lead Intelligence — Product Design

**Version:** 0.2 | **Status:** Expanded UX draft; supplied VSPH visual baseline; wireframes pending | **Date:** 2026-12-04  
[Index](01_INDEX.md) · [PRD](03_PRD.md) · [Architecture](05_architecture.md)

## 1. Purpose

This document will become the frontend and user experience specification after the product and technical requirements have been reviewed. The supplied [root DESIGN.md](../DESIGN.md) is the visual design-system baseline for brand colors, typography, spacing, layout and component conventions. This document governs product workflows, information architecture, interaction states and accessibility. Final screen layouts, wireframes and product-specific status mappings remain open. Do not import unrelated outreach states as application features.

## 2. Current design direction (proposed)

Local browser-based agent operations and intelligence workspace, not a conventional CRM. Prefer a desktop-friendly responsive layout, clear evidence and provenance, explicit unknown states, transparent costs and execution control. React/Vite/TypeScript and Tailwind/shadcn are proposed, not a visual identity. CLI remains independently usable.

## 3. Candidate information architecture

| Page / area | Purpose |
| --- | --- |
| Overview | System health, discovery metrics, qualified/reviewed counts, active runs |
| Campaigns | Configure objective, filters, source selection, provider/model and budgets |
| Businesses | Candidate identity, domain status, history and deduplication |
| Website audits | Reproducible measurements, coverage, timestamps, screenshots, source links |
| Opportunities | Ranked leads, scoring components, confidence, evidence and review |
| Company details | Unified company profile, history, findings, contacts, opportunities |
| Contacts | Public business channels and relevant professional roles with provenance |
| Research runs | Live/historical execution events, budgets, progress, errors and stop reasons |
| Knowledge base | Service catalog, target profiles, signal rules and exclusions |
| Sources | Approved discovery adapters, quotas, health and policy settings |
| Evaluations | Baseline comparisons and review metrics |
| Settings | OpenAI key, Ollama endpoint/models, local storage and limits |

This is a candidate page inventory; combine or defer pages where MVP simplicity benefits. No requirement to build all pages as separate routes.

## 4. Key interaction concepts

Campaign setup → start → live run inspection → ranked opportunity list → company/audit evidence detail → review → export. Model settings support masked API key, connection test, available models, capability status, context limits, explicit cost budget and no silent paid fallback. Ollama settings list installed models from local server. Run view shows real events and counts rather than fabricated percentage progress; reconnect from durable history. Opportunity detail separates website health, commercial fit, confidence and unknown sales intent. Review state is separate from machine classification.

Empty/loading/error/partial/blocked states must be designed. Unknown values are not silently treated as zero. No exposure of secrets, raw untrusted HTML or private model reasoning. Synthetic example data only in design assets.

## 5. Deferred Round 03 work

- User journeys and task prioritization; actual navigation/route map.
- Wireframes and interaction specifications, including campaign form and evidence viewer.
- Visual direction, responsive breakpoints, accessibility and keyboard behavior.
- Component library and design tokens; chart/table/status semantics.
- Provider onboarding, error recovery, cancellation/resume and scheduling interactions.
- Installation, startup, backup/restore and export experience.
- Usability testing, UI acceptance criteria and final MVP page scope.

Keep this file as the single design specification. The following elaborates proposed UX behavior; it is not an approved final mockup.


## 6. Product shell and navigation

Proposed persistent left navigation with compact groups: Research (Overview, Campaigns, Runs), Intelligence (Businesses, Website Audits, Opportunities, Contacts), Configuration (Knowledge, Sources, Settings), Quality (Evaluations). Collapse sidebar at narrow widths. Top bar shows local instance/worker health, selected context and active runs; don't display decorative metrics disconnected from data. Prefer an evidence-first workspace with dense but readable tables and accessible detail panes. Exact visual identity, colors, typography, spacing and final branding remain pending.

## 7. Screen requirements

| Screen | Essential contents and actions |
| --- | --- |
| Overview | Counts with date/run filters; distinguish discovered, qualified, reviewed, failed; active jobs, source/provider health, recent results |
| Campaigns | Draft/edit, targeting and source filters, seed CSV import, model selection, cost/time limits, qualification criteria, start preflight |
| Research runs | Run list, durable status, counts by stage, budget used/remaining, current job, event timeline, errors, cancel/recover controls |
| Businesses | Search, region/industry/site status, provenance, duplicate candidates, details and historical observations |
| Website audits | Page/check coverage, measured values, severity/status, tool version/viewport, screenshots, source links and limitations |
| Opportunities | Filters for score/confidence/service/review, evidence-linked rationale, uncertainty, contact availability, review and export |
| Company detail | Identity/source record, website history, audits, signals, opportunities, contact roles and related runs |
| Contacts | Role/source/channel/relevance/freshness, link to business, unknown or unverified labels, minimal business contact info |
| Knowledge | View/edit versioned service/profile/rule definitions, validate and preview effect on new runs, no confidential public Git content |
| Sources | Enabled policy-reviewed providers, quota/rate/health, terms/license link, explicit paid access, diagnostics |
| Evaluations | Compare baseline/agent with sample size, precision/evidence metrics, runtime and cost; distinguish synthetic vs live |
| Settings | Provider onboarding, masked OpenAI secret, Ollama installed-model discovery, connection/capability test, resource limits, local data and backup controls |

Prefer combined detail tabs and contextual panels rather than duplicating records in multiple pages. Exact MVP route list remains a review decision.

## 8. Interaction specifications

Campaign form: objective and seed mode, targeting filters, allowed sources, selected inference provider/model, limits, summary of effective policy. Validate before creating run; show missing source/model capability, local/cloud data disclosure and paid budget. Save draft without starting. Starting is explicit and produces durable run ID; no model calls simply from opening form.

Run view: list actual counts (discovered, queued, audited, qualified, rejected, inconclusive) and elapsed time; determinate progress only with known denominator, otherwise indeterminate. Display state, last event timestamp and stop reason. Reconnect SSE using event ID and refresh current state. Cancellation requires clear confirmation when active work may be lost, then show cancelling until persisted terminal state. Recovery shows previous run lineage and any ambiguous cost; changing provider/config starts new run. Closing tab does not stop worker.

Opportunity review: show observation → evidence → inference → service fit. Separate website health and measurement coverage, opportunity score or score interval, confidence and explicit/unknown purchase intent. Open evidence in safe viewer with URL, timestamp, excerpt, audit artifact and limitations. Review actions approve/reject/defer with optional notes; rejection reason requested for evaluation. Human review does not alter measured audit data. Export preview includes review state and provenance; select rows/filters, confirm sensitive public contact export.

Settings: choose OpenAI or local Ollama. Never display full saved key; allow replace/remove and explicit test connection, models and capability check. Show provider error actionable; no implicit inference calls or remote fallback. Local inference still requires internet for live discovery. Low-resource profile visible; show model/worker status. Destructive data deletion/restore needs confirmation and scope preview.

## 9. UI state and accessibility

Every data surface has loading, empty, success, partial, unavailable, error and stale states where relevant. Unknown is not a zero, pass or fail. Blocked source is not a broken website. Never invent percentages, counts or real prospects in mockups. Use keyboard navigation, visible focus, semantic headings/table headers, labels for fields, accessible status text (not color alone), screen-reader announcement for important asynchronous transitions, reasonable contrast and reduced-motion support. Dense tables should allow horizontal scroll or adapted detail on small viewports, preserve column meaning and expose filters/reset.

## 10. Proposed low-fidelity workspace hierarchy

- Overview: header and actual KPI counts; active runs table; recent opportunities; source/model status.
- Campaign builder: targeting/source section; model/budget section; preflight summary and explicit start.
- Research run: status summary and counts; event stream; candidate queue; selected job/evidence detail.
- Opportunities: search/filter toolbar; ranked table; detail pane with issue evidence, service fit and review.
- Settings: providers, sources, resource limits, storage/backup and diagnostics.

Screen layouts should be finalized from operator workflow using the supplied VSPH design system rather than copying unrelated CRM workflows. No final graphic design or Figma artifact is created in this documentation round.

## 11. UX acceptance

Operator can configure a valid campaign, see why invalid config is blocked, start and leave/reconnect a run, inspect evidence and uncertainty, understand partial/cancelled/error outcomes, review/export selected results, replace key without exposing it, select installed local model, and recover local data safely. Verify keyboard-only workflow and screen-reader labels, narrow viewport, empty workspace, blocked site, provider outage, lost event stream and destructive-action confirmation. No actual UI implementation or schedule is authorized here.
