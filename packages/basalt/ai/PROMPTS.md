# Basalt Agent Prompts

Canonical copy-and-paste prompts for `@nocoo/basalt` (v3.8.0).
Synced verbatim between `https://basaltui.com/prompts`, `https://basaltui.com/prompts.md`, and `node_modules/@nocoo/basalt/ai/PROMPTS.md`.

## Agent Situation Triage (Read This First)

Before editing code, inspect this repository and pick **exactly one** track below. Do not run unrelated tracks.

| Case | When this applies | Quick check | Follow section |
| ---- | ----------------- | ----------- | -------------- |
| Case A | `@nocoo/basalt` is NOT listed in `package.json` | `rg '"@nocoo/basalt"' package.json` | `## Onboard a Project` (`<!-- prompt:onboard:start -->`) |
| Case B | `@nocoo/basalt` is installed below `v3.8.0` OR repo still has bare HTML controls / legacy migration work | `node -p "require('./node_modules/@nocoo/basalt/package.json').version" && rg -c '<(select|option|dialog)\b' src/` | `## Upgrade & Self-Audit` (`<!-- prompt:upgrade:start -->`) |
| Case C | Already on `@nocoo/basalt` `v3.8.0` — auditing newly written screens for redundant overrides, corners, spacing, or clipping | `node -p "require('./node_modules/@nocoo/basalt/package.json').version"` | `## Audit & Strip Overrides` (`<!-- prompt:clean-usage:start -->`) |

- **Always (all cases)**: Verify `AGENTS.md` / `CLAUDE.md` contains the current `<!-- basalt:start -->` ... `<!-- basalt:end -->` block from `https://basaltui.com/agents.md`.
- **Core principle across all cases**: Use official `@nocoo/basalt` primitives out of the box without extra visual `className` overrides (`bg-*`, `border*`, `ring-*`, `rounded-*`, `shadow-*`, slot `p-*`) or private `.basalt-*` CSS.

### Universal One-Click Router Prompt (For Humans)

<!-- prompt:router:start -->
Fetch https://basaltui.com/prompts.md (or read node_modules/@nocoo/basalt/ai/PROMPTS.md if @nocoo/basalt v3.8.0 is already installed).
First run the 'Agent Situation Triage' check at the top of that document to classify this repository:
- Case A (@nocoo/basalt not in package.json) -> follow ONLY '## Onboard a Project' (<!-- prompt:onboard:start -->).
- Case B (@nocoo/basalt < v3.8.0, or bare HTML controls / migration needed) -> follow ONLY '## Upgrade & Self-Audit' (<!-- prompt:upgrade:start -->).
- Case C (already on @nocoo/basalt v3.8.0, cleaning up UI overrides) -> follow ONLY '## Audit & Strip Overrides' (<!-- prompt:clean-usage:start -->).
State which case matched and why, execute that section end-to-end (plus sync AGENTS.md from https://basaltui.com/agents.md), verify typecheck + build, and summarize changes.
<!-- prompt:router:end -->

---

## Onboard a Project

> **First-time setup** — Installs @nocoo/basalt, wires the stylesheet and root provider contracts, enforces retrieval-over-memory from ai/registry.json, and saves repo rules into AGENTS.md.

<!-- prompt:onboard:start -->
Onboard this project to @nocoo/basalt (v3.8.0) and follow the official Basalt design contract end-to-end.

## 1. Read Ground Truth Before Writing Code (Retrieval-Over-Memory)
- Read installed package docs first: `node_modules/@nocoo/basalt/ai/registry.json`, `ai/DESIGN.md`, `ai/INTEGRATION.md`, `ai/RECIPES.md`, `ai/PROMPTS.md`, and `ai/USAGE.md`.
- If fetching online docs, use raw Markdown endpoints instead of scraping HTML: `https://basaltui.com/llms.txt`, `https://basaltui.com/setup.md`, `https://basaltui.com/agents.md`, `https://basaltui.com/prompts.md`, `https://basaltui.com/ui/<slug>.md`, `https://basaltui.com/ui/overview/<category>.md`, and `https://basaltui.com/templates/<slug>.md`.
- Never guess component props, CSS token names, or subpaths from memory; verify every import against `ai/registry.json`.

## 2. Install & Wire Stylesheets
- Install `@nocoo/basalt` (requires React 19; `DatePicker` and `DataTable` are built-in; install `recharts` only if rendering charts):
```bash
bun add @nocoo/basalt
# or: npm install @nocoo/basalt
```
- Choose ONE stylesheet contract:
  - **Tailwind CSS v4** (put Basalt BEFORE Tailwind):
```css
@import "@nocoo/basalt/styles";
@import "tailwindcss";
```
  - **Standalone CSS (no Tailwind)**:
```ts
import "@nocoo/basalt/styles/standalone";
```
- Optional self-hosted Inter + JetBrains Mono fonts: `import "@nocoo/basalt/fonts.css";`.

## 3. Mount Root Providers & App Shell
- Wrap the app root with `ThemeProvider`, optional `AccentProvider`, `LinkProvider` (bridging React Router or Next.js `Link` so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` never hard-reload), and ONE global `<Toaster />` without an `id`.
- In Next.js App Router, isolate providers and interactive Basalt components inside `"use client"` modules.
- Compose application layouts using Basalt's matte L0–L3 island ladder: `AppShell` (`layout="responsive"`) -> `Sidebar` + `AppHeader` (`titleAs="span"` when a `PageHeader` renders the page `<h1>`) + `ContentIsland` (L1) -> `LayerCard` (L2) -> `LayerCard.Well` (nested L1/L3).

## 4. Mandatory Basalt Design Invariants (Use Primitives Without Overrides)
- **Use Basalt primitives everywhere**: never hand-roll `<select>`, `<input>`, `<textarea>`, `<button>`, `<dialog>`, `<table>`, `<progress>`, or custom modals/dropdowns when a Basalt component exists.
- **No visual overrides on primitives**: let Basalt components own their background, border/ring, radius (`superellipse(1.6)` + concentric `--basalt-nested-radius`), padding, and shadow. Only pass structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans).
- **Zero glassmorphism or raw palettes**: never use `backdrop-blur`, raw `shadow-sm/md/lg`, or raw Tailwind colors (`bg-gray-*`, `text-slate-*`, `text-red-*`). Use only `--basalt-*` tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`, `shadow-basalt-*`).
- **Semantic ink vs solid fill**: use `text-basalt-danger` for error/negative text and icons; reserve `bg-basalt-danger-solid` strictly for solid button fills with white text.
- **4px spacing ladder & proximity**: start at `4px` and step by multiples of 4 (`4/8/12/16/24/32px`); outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack); keep within-group gaps strictly tighter than between-group gaps (>= 2:1); never double-pad (`LayerCard.Empty`, not `LayerCard.Body > Empty`) or stack `gap + margin-top`.
- **Anti-clipping**: prefer `LayerCard.Well` for recessed sections inside a card; if wrapping a top-level `LayerCard` in a custom `overflow-*` container, include `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).

## 5. Persist Repo Rules & Verify
- Fetch `https://basaltui.com/agents.md` and append its `<!-- basalt:start -->` ... `<!-- basalt:end -->` block into this repository's `AGENTS.md` (or `CLAUDE.md`).
- Run TypeScript typecheck, production build, and verify rendered screens in Light mode, Dark mode, and 390px mobile viewport with zero horizontal overflow.
<!-- prompt:onboard:end -->

---

## Upgrade & Self-Audit

> **Migration & hygiene** — Upgrades @nocoo/basalt, runs deterministic rg self-audits to eliminate bare HTML controls (like raw <select>), prunes redundant CSS overrides and extra className props, and verifies corners, spacing, contrast, and anti-clipping.

<!-- prompt:upgrade:start -->
Upgrade this project to @nocoo/basalt (v3.8.0) and run a complete Basalt compliance self-audit to eliminate bare/hand-rolled controls, redundant CSS overrides, and corner/spacing/contrast drift.

## Phase 1 — Upgrade Package & Refresh Ground Truth
- Upgrade `@nocoo/basalt` to the latest release and inspect `node_modules/@nocoo/basalt/ai/COMPATIBILITY.md`, `ai/DESIGN.md`, `ai/INTEGRATION.md`, and `ai/registry.json` (or fetch `https://basaltui.com/ui/<slug>.md`).
- Verify root setup invariants:
  - Tailwind v4 imports `@nocoo/basalt/styles` BEFORE `@import "tailwindcss"` (or uses `@nocoo/basalt/styles/standalone` exclusively).
  - Exactly ONE `<Toaster />` is mounted at the app root (without an `id`).
  - `LinkProvider` is mounted so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` use client-side routing.
  - Refresh the `<!-- basalt:start -->` ... `<!-- basalt:end -->` block in `AGENTS.md` / `CLAUDE.md` from `https://basaltui.com/agents.md`.

## Phase 2 — Run Deterministic Self-Audit Scans
Run every scan below against your application source (`src/` or `app/`) before editing, and fix every genuine violation:
```bash
# Bare HTML & hand-rolled controls
rg -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\b|role="(listbox|combobox|dialog|alertdialog|menu|tablist|switch)"|fixed inset-0' src/
# Raw Tailwind palettes, shadows & glassmorphism
rg -n '(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|shadow-(xs|sm|md|lg|xl|2xl)|backdrop-blur' src/
# Redundant className overrides on Basalt primitives
rg -n '<(LayerCard|Button|Input|Select|SelectTrigger|Textarea|DialogContent|SheetContent|Badge|StatCard|Field|TabsContent|Empty|Banner|DataTable)\b[^>]*className=' src/
# Arbitrary px/rem hacks & private CSS targeting Basalt internals
rg -n '(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|gap|space-y|space-x|rounded|text|h|w)-\[[0-9]' src/ && rg -n '(\.basalt-|\[data-basalt-|\[data-slot=|!important)' src/ --glob '*.css'
# Solid button fill tokens misused as text ink
rg -n 'text-basalt-[a-z-]+-solid\b' src/
```

## Phase 3 — Eliminate Bare HTML & Hand-Rolled Controls
Inspect every hit from the bare-control scan and replace custom/native implementations with canonical Basalt primitives:
- <select>, <option>, custom dropdown -> `Select / Combobox / MultiSelect` (`@nocoo/basalt/components/select`) — Use Select for single pick, Combobox for searchable pick, MultiSelect for tags.
- <input>, password, search, date -> `Input / SensitiveInput / InputGroup / DatePicker` (`@nocoo/basalt/components/input`) — Pair with Field and Label (htmlFor) so errors wire aria-invalid and aria-describedby.
- checkbox / radio / toggle / range -> `Checkbox / RadioGroup / Switch / Slider` (`@nocoo/basalt/components/checkbox`) — Never build custom clickable divs with role='switch' or bare <input type='checkbox'>.
- <textarea> -> `Textarea` (`@nocoo/basalt/components/textarea`) — Supports natural growth, autoResize, and shared error/focus states.
- <button>, action <a>, segmented tabs -> `Button / LinkButton / SegmentControl / ToggleGroup` (`@nocoo/basalt/components/button`) — Mount LinkProvider at app root so LinkButton routes internally without full reloads.
- <dialog>, fixed inset-0 modal/drawer -> `Dialog / AlertDialog / ConfirmDialog / Sheet` (`@nocoo/basalt/components/dialog`) — DialogContent & SheetContent own flex-col gap-basalt-layout (16px) and focus trapping.
- <table>, custom data grid -> `Table / DataTable / TablePager` (`@nocoo/basalt/components/data-table`) — Built-in sorting, filtering, selection, pagination, and single-layer empty/error states.
- <progress>, <meter>, custom bar -> `Progress / Meter` (`@nocoo/basalt/components/progress`) — Meets WCAG SC 1.4.11 contrast in both light and dark modes.
- Hand-rolled empty / loading / alert box -> `Empty (LayerCard.Empty) / Skeleton / Banner / toast()` (`@nocoo/basalt/components/empty`) — Mount one global <Toaster /> at app root without an id.
- Keep `<form>` semantics intact, wrap form controls in `<Field label=... htmlFor=... error=...>`, and ensure every error message binds `aria-invalid` and `aria-describedby`.
- Only retain native `<input type="hidden">` or file inputs encapsulated inside `FileDropzone`.

## Phase 4 — Strip Unnecessary CSS Overrides & Redundant Classes
Audit every `className` passed to a Basalt component and every application stylesheet, then DELETE anything redundant or conflicting:
- **Remove duplicate component styling**: delete caller `bg-*`, `text-*` (default color), `border*`, `ring-*`, `rounded-*`, `shadow-*`, and focus-ring classes on `LayerCard`, `Button`, `Input`, `SelectTrigger`, `Textarea`, `DialogContent`, `SheetContent`, `Badge`, `StatCard`, `Banner`, and `DataTable`. Keep only layout-level classes (`w-full`, `flex-1`, `min-w-0`, grid spans).
- **Remove slot-padding overrides & double padding**:
  - Never pass padding overrides (`p-*`, `px-*`, `py-*`) onto `LayerCard.Body`, `LayerCard.Header`, `LayerCard.Footer`, or `DialogContent`.
  - Replace `<LayerCard.Body><Empty ... /></LayerCard.Body>` with `<LayerCard.Empty ... />`.
  - Ensure single-cell `colSpan` empty/loading/error `<TableCell>` elements set `p-0` so `<Empty>` does not double-pad.
  - Remove redundant `mt-basalt-layout` on first-child field/content wrappers inside `DialogContent`, `AlertDialogContent`, and `SheetContent` (they now own `flex-col gap-basalt-layout` = 16px).
  - Remove redundant `space-y-basalt-card` overrides on `<SectionRule>`.
- **Delete private CSS & `!important` hacks**: remove custom CSS selectors targeting `.basalt-*`, `[data-basalt-*]`, or `[data-slot=*]`, and delete `!important` overrides.
- **Remove raw Tailwind palettes, raw shadows, and glassmorphism**: replace `bg-gray-*` / `text-slate-*` / `text-red-*` / `shadow-sm/md/lg` / `backdrop-blur` with Basalt tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`, `shadow-basalt-*`).

## Phase 5 — Verify Corners, Spacing, Contrast & Anti-Clipping
- **Continuous & concentric corners**: remove all `rounded-*` overrides on Basalt primitives so `superellipse(1.6)` and `--basalt-nested-radius` apply automatically; custom wrappers must use `rounded-basalt-*`.
- **Semantic ink contrast**: confirm `rg -n 'text-basalt-[a-z-]+-solid\b' src/` returns **0** matches (use `text-basalt-danger`, never `text-basalt-danger-solid` for text/icons).
- **4px spacing ladder & proximity**: verify layout spacing uses 4px multiples (`4/8/12/16/24/32px`), outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack), and within-group gaps are strictly smaller than between-group gaps (>= 2:1). Replace non-optical `space-xs` (2px) and `space-md` (6px) in page layouts with `space-sm` (4px) or `space-lg` (8px).
- **Anti-clipping**: replace nested `<LayerCard>` inside `<LayerCard>` with `<LayerCard.Well>` where recessed styling fits; for any custom `overflow-hidden` / `overflow-auto` wrapper around a top-level `LayerCard`, add `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).
- **Accessibility**: verify exactly one `<h1>` per page (`AppHeader` defaults to `span`), accessible labels match visible text (`Label-in-Name`), and keyboard focus rings remain visible.

## Phase 6 — Final Verification & Audit Report
1. Re-run all 5 `rg` scans from Phase 2 and confirm zero unresolved violations.
2. Run the project's lint, TypeScript typecheck, unit tests, and production build.
3. Visually verify Light mode, Dark mode, and 390px mobile viewport (zero clipped card borders/shadows, zero horizontal overflow).
4. Report a concise summary listing: (a) bare/hand-rolled controls replaced, (b) redundant CSS rules and `className` overrides deleted, and (c) corner/spacing/contrast/a11y fixes verified.
<!-- prompt:upgrade:end -->

---

## Audit & Strip Overrides

> **Zero-override cleanup** — Focused 5-zone self-audit and auto-correction prompt covering corners, 4px spacing/visible edges, card nesting/anti-clipping, matte surfaces/ink contrast, and zero-override primitive usage.

<!-- prompt:clean-usage:start -->
Self-audit and clean up this @nocoo/basalt (v3.8.0) consumer codebase. Core principle: use official @nocoo/basalt primitives out of the box and remove all unnecessary visual overrides, redundant classes, and hand-rolled controls.

Reference contract: `node_modules/@nocoo/basalt/ai/DESIGN.md` and `https://basaltui.com/prompts`.

## Rules: Keep Layout Classes Only, Strip All Visual Overrides
- **Allowed on Basalt primitives**: structural layout positioning (`w-full`, `flex-1`, `min-w-0`, `shrink-0`, grid/flex placement) and documented component props (`variant`, `size`, `padding`, `divided`, `attached`).
- **Forbidden on Basalt primitives**: redundant `bg-*`, default `text-*` colors, `border*`, `ring-*`, `rounded-*`, `shadow-*`, `backdrop-blur`, arbitrary `p-[*]`/`h-[*]`, slot padding overrides (`LayerCard.Body`/`Header`/`Footer`, `DialogContent`), and private CSS selectors targeting `.basalt-*` / `[data-basalt-*]` / `[data-slot=*]` or `!important`.

## Zone-by-Zone Self-Audit & Correction Checklist
### 1. Continuous & Concentric Corners
- **DO**: Use built-in Basalt radius & concentric nesting — Keep LayerCard (12px), Button/Input (8px), compact chips (6px), and capsules (full) at their native radius without className overrides.
- **DON'T**: Overriding primitives with raw Tailwind or mismatched radii — Passing rounded-xl / rounded-2xl / rounded-[14px] onto LayerCard, Button, or Input breaks superellipse(1.6) curvature.
- **Self-audit scan**: `rg -n 'rounded-(none|xs|sm|md|lg|xl|2xl|3xl|\[)' src/ && rg -n '<(LayerCard|Button|Input|SelectTrigger|DialogContent|Badge)\b[^>]*rounded-' src/`

### 2. 4px Spacing Ladder, Proximity & Visible Edges
- **DO**: Outer >= inner, 2:1 proximity, single owner per boundary — Page sections 24px (16px on mobile) >= card grids 16×16px >= card body 16px > inner list stacks 12px > label/copy pairs 4–8px.
- **DON'T**: Double padding, gap+margin stacking, off-4px drift & flat cadence — Nesting <Empty /> inside <LayerCard.Body> (16+24 = 40px double padding) or adding mt-basalt-layout inside DialogContent (16+16 = 32px stacked).
- **Self-audit scan**: `rg -n '(p|px|py|pt|pb|m|mx|my|mt|mb|gap|space-y|space-x)-(\[[0-9]|0\.5|1\.5|2\.5|3\.5)|basalt-space-(xs|md)' src/`

### 3. Card Perimeter, Nesting & Anti-Clipping
- **DO**: Use LayerCard + LayerCard.Well cleanly without border/shadow hacks — Render <LayerCard> with default surface styling — never add border, ring-1, bg-white, or shadow-md.
- **DON'T**: Wrapping cards flush in overflow-hidden or re-painting borders/shadows — Wrapping a top-level <LayerCard> inside <div className='overflow-hidden p-0'> slices off outer drop shadows and focus rings along the clipped edge.
- **Self-audit scan**: `rg -n '<LayerCard\b[^>]*className=[^>]*\b(border|ring-|shadow-|bg-)' src/ && rg -n 'overflow-(hidden|auto|x-auto|y-auto)' src/`

### 4. Matte Surfaces, Semantic Ink & Zero Glass
- **DO**: Matte L0–L3 surfaces + semantic ink tokens (>= 4.5:1) — Use text-basalt-danger for validation errors and negative trends (5.18–7.01:1 in both themes).
- **DON'T**: Solid fill tokens as text, raw Tailwind colors, or glassmorphism — Using text-basalt-danger-solid on text or icons drops dark-mode contrast to 2.99–3.87:1 (WCAG AA fail).
- **Self-audit scan**: `rg -n 'text-basalt-[a-z-]+-solid\b|(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|shadow-(xs|sm|md|lg|xl|2xl)|backdrop-blur' src/`

### 5. Use Native Basalt Primitives Without Overrides
- **DO**: Compose official primitives cleanly with zero visual overrides — Use Select, Combobox, MultiSelect, Input, SensitiveInput, Field, Button, LinkButton, Dialog, DataTable, Tabs, and Empty directly.
- **DON'T**: Hand-rolling bare <select>/<button> or piling custom classes on primitives — Rendering bare <select>, <input>, <button>, <dialog>, or <table> bypasses Basalt focus rings, touch targets, ARIA wiring, and dark mode.
- **Self-audit scan**: `rg -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\b' src/ && rg -n '(\.basalt-|\[data-basalt-|\[data-slot=|!important)' src/ --glob '*.css'`

## Required Output
1. Apply minimal, behavior-preserving fixes across all 5 zones (do not rewrite business logic).
2. Re-run every zone scan above and verify zero remaining violations.
3. Run typecheck, lint, and build, then report a concise diff summary of removed overrides and replaced bare controls.
<!-- prompt:clean-usage:end -->
