# VSPH Lead Intelligence — Product Design

**Version:** 0.1 | **Status:** Reserved for Round 03; preliminary concepts only | **Date:** 2026-12-04  
[Index](01_INDEX.md) · [PRD](03_PRD.md) · [Architecture](05_architecture.md)

## 1. Purpose

This document will become the frontend and user experience specification after the product and technical requirements have been reviewed. No final design, layout, branding, typography, palette, component system or wireframes have been approved. Preserve the concepts already discussed without prematurely deciding implementation details.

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

Keep this file as the single reserved design document until the next planning round. Do not interpret the above as approved final mockups.

