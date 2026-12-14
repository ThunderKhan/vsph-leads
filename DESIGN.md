# VSPH Design System

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `vsph-navy` | `#00255A` | Primary backgrounds, headings, primary buttons |
| `vsph-core-blue` | `#0069C8` | Primary actions, links, hover states, active nav |
| `vsph-light-blue` | `#50C0E8` | Accents, subtle highlights |
| `vsph-grey` | `#F1F2F2` | Page background, muted surfaces |
| `vsph-white` | `#FFFFFF` | Card backgrounds, inverse text |
| `vsph-black` | `#000000` | Body text |

## Semantic Colors

| Status | Hex | Class |
|---|---|---|
| New | `#0069C8` | `bg-vsph-core-blue text-white` |
| Read | `#00255A` | `bg-vsph-navy text-white` |
| Replied | `#7C3AED` | `bg-purple-600 text-white` |
| Archived | `#F1F2F2` | `bg-vsph-grey text-vsph-navy` |
| Pending | `#0069C8` | `bg-vsph-core-blue text-white` |
| Confirmed | `#00255A` | `bg-vsph-navy text-white` |
| Unsubscribed | `#F1F2F2` | `bg-vsph-grey text-vsph-navy` |
| Bounced | `#EF4444` | `bg-red-600 text-white` |
| Draft | `#F1F2F2` | `bg-vsph-grey text-vsph-navy` |
| Sending | `#0069C8` | `bg-vsph-core-blue text-white` |
| Sent | `#00255A` | `bg-vsph-navy text-white` |
| Failed | `#EF4444` | `bg-red-600 text-white` |

## Typography

- **Font**: Inter (sans-serif), Arial fallback
- **Headings**: `vsph-navy`, font-semibold or font-bold
- **Body**: `vsph-navy` / `vsph-navy/60` for secondary
- **Captions**: `text-xs text-vsph-navy/60`

## Spacing

- Page padding: `p-6` (24px)
- Section gap: `space-y-6`
- Card padding: `p-4` or `p-6`
- Grid gap: `gap-4` or `gap-6`

## Layout

- **Sidebar**: `w-64`, `bg-white`, `border-r border-vsph-grey`, hidden on mobile (`md:flex`)
- **Header**: `bg-white`, `border-b border-vsph-grey`, `px-6 py-4`, sticky feel
- **Main**: `flex-1 overflow-y-auto p-6`
- **Page background**: `bg-vsph-grey text-vsph-navy`
- **Page max-width**: None (full width admin)

## Components

### Button (Primary)
`rounded-md bg-vsph-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-vsph-core-blue disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-vsph-core-blue`

### Button (Secondary/Ghost)
`rounded-md border border-vsph-grey bg-white px-3 py-2 text-sm text-vsph-navy hover:bg-vsph-grey disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-vsph-core-blue`

### Button (Danger)
`rounded-md border border-vsph-grey bg-white px-3 py-2 text-xs text-red-600 hover:bg-red-50 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-red-600`

### Input
`rounded-md border border-vsph-grey bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vsph-core-blue disabled:opacity-60`

### Select
Same as Input, plus `appearance-none`

### Card
`rounded-md border border-vsph-grey bg-white overflow-hidden` with inner `p-4` or `p-6`

### Badge (Status)
`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold` + semantic color

### Empty State
Centered text, `text-vsph-navy/60`, `py-6`, `text-center`

### Form Label
`text-sm font-medium text-vsph-navy/80 mb-1 block`

### Form Helper
`text-xs text-vsph-navy/60 mt-1`

## Z-Index

- Overlay/modal backdrop: `z-50`
- Modal content: `z-50` (sibling of backdrop)
- Toasts/notifications: `z-60` (not yet implemented)

## Rules

1. No arbitrary colors — use the theme tokens only.
2. No `!important`.
3. All buttons need hover and disabled states.
4. All inputs need focus rings.
5. Cards need subtle borders, never shadows heavier than `shadow-sm`.
6. Modals need a clickable backdrop that closes them.
7. Empty states guide the user to the next action.
8. Primary action buttons use `vsph-navy`, secondary use ghost style.
9. Destructive actions use red text on white, never filled red.
10. Table rows use `divide-y divide-vsph-grey`, never zebra striping.

## Lead Intelligence v0.3 layout extension (proposed)

Preserve supplied brand tokens and typography. Discover uses collapsible compact navigation, sticky search/skill chips and facets, split result/detail layout with contextual canvas; narrow screens use drawer and stacked details with back restoring selection. Lead cards prioritize identity, fit, evidence and review over decorative art. Use visible focus, semantic status text and shared component styles; do not import unrelated outreach states. See [product UX](docs/06_design.md) and [workspace](docs/16_DISCOVERY_WORKSPACE.md). Optional A2UI must use the same tokens and accessibility rules.

## Overview and shared shell — neutral reporting refinement

Owner-approved visual correction for TCT-R-001: neutral primary text `#182230`, secondary `#667085`, divider `#E4E7EC`, quiet surface `#F7F8FA`, active-navigation tint `#EDF4FB`; retain VSPH navy for the primary action and focal business total, core blue for links and measured chart data. Scope these tokens to the workspace shell and Overview; feature-local legacy tokens remain intact. Keep Inter / Arial fallback; no remote font request. 256px desktop sidebar, single top-level title (no duplicate breadcrumb), 32px report inset on desktop, 16px compact inset, 24–28px groups, 14px body, 13px metadata. No fabricated activity in empty state: show true totals and one next action; mount populated reports only when businesses exist. Charts have pointer and keyboard day inspection, no visible range slider. Use reduced-motion-aware feedback on controls; no decorative continuous loops. This is a scoped refinement, not a global redesign of unrelated surfaces.

### Collapsible workspace navigation and centered first use

Owner requested a manually collapsible sidebar: 256px expanded / 72px icon rail on desktop, compact icon-only row on narrow screens. Animate the grid track over 240ms, retain accessible names and focus, store the preference locally with a safe fallback, and disable motion when requested. Center the first-use content in the available report canvas, keeping the real count, one CTA and a compact noninteractive three-stage discovery workflow. No fictional records on the live surface.

### Discovery-led report composition

One all-time business total anchors a 30-day observed-business chart; a secondary attention panel contains pending reviews, a real ranked-list disclosure, and research counts. Evidence coverage and audit attempts are separate compact reports. Recent businesses use domain-only display and snapshot-relative dates with exact UTC metadata. Empty first use uses a geometric discovery/evidence/review diagram and one CTA. Preserve previous data during refresh; failures explicitly identify stale data. Overview header is in document flow to avoid overlaying reports; shared sidebar remains sticky. Capture full-page screenshots from scroll origin. Motion uses bounded CSS feedback and reduced-motion paths, not new libraries. No font asset added; actual Inter availability must be verified locally.

### VSPH vector branding

Use the owner-supplied logo as the source for hand-reconstructed geometric SVG artwork in `frontend/public/branding`. Omit the original small slogan; adapt the original white lettering to VSPH navy for the light sidebar. The expanded state uses the full outlined wordmark and symbol, collapsed state uses the identical symbol only with a separate accessible expansion button; use the symbol as the favicon. No embedded raster, font dependency or external request. Maintain the existing sidebar widths and reduced-motion behavior.

### Icon system and compact branding

Use Tabler Icons v3.41.1 outline geometry for the shared workspace shell and Overview. Local typed subset in `frontend/src/ui/Icon.tsx`; MIT notice in `frontend/public/licenses/tabler-icons.txt`. No icon font, CDN or package installation. Use 24-unit geometry at 20px navigation and 16px inline control sizes, with currentColor and 2-unit source stroke. Keep the user-supplied VSPH vector artwork unchanged; 116px full logo on desktop, 104px narrow, 28px collapsed mark. Keep focusable, labelled sidebar controls and fixed 76px desktop brand region across collapse states. No unrelated feature migrations in this pass.

### Populated Overview — lead intelligence refinement

Operate mode: precise, quiet research ledger. The actual ranked businesses are the product-specific moment, not decorative chrome. The main discovery chart occupies roughly two thirds of the report canvas, with readable integer grid ticks and explicit latest partial-day context. Pending review and research run status sit in a restrained attention surface; a labelled button focuses the visible ranked section. Evidence and period audit reports use a single divided band instead of competing cards. Recent businesses and ranked opportunities sit side by side when the available content width permits; review totals and dispositions are disclosed separately. Header holds the compact fictional-data notice or last live update; no redundant footer or full-width preview banner. Responsive layout follows the report container width and preserves the compact sidebar. Keep keyboard chart inspection, reduced-motion paths, real source limitations, exact dossier and run links, and read-only preview isolation.
