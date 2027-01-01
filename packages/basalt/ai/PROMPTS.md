# Basalt Agent Prompts

Canonical copy-and-paste prompts for `@nocoo/basalt` (v3.10.4).
Byte-identical between `https://basaltui.com/prompts.md` and `node_modules/@nocoo/basalt/ai/PROMPTS.md`, and rendered verbatim on `https://basaltui.com/prompts`.

## Agent Situation Triage (Read This First)

Before editing code, inspect the consuming app and pick **exactly one** track below in order (A -> B -> C). Do not run unrelated tracks.

| Case | When this applies | Follow section | Goal |
| ---- | ----------------- | -------------- | ---- |
| Case A | `@nocoo/basalt` is NOT declared in the consuming app's `package.json` (`dependencies`, `devDependencies`, `peerDependencies`, or `optionalDependencies`) | `## Onboard a Project` | Install `@nocoo/basalt`, read local `ai/` docs, wire styles/providers, and sync `AGENTS.md`. |
| Case B | `@nocoo/basalt` is declared and (after resolving/installing) the installed version is `< v3.10.4` (semver) OR owned app UI has confirmed legacy/bare HTML migration work | `## Upgrade & Self-Audit` | Upgrade if installed is below target (reconcile local `ai/` docs if newer), migrate bare controls safely, and strip overrides. |
| Case C | `@nocoo/basalt` is declared and the installed version is `>= v3.10.4` with no legacy widget migration needed | `## Audit & Strip Overrides` | Run the 6-zone override, corner, spacing, anti-clipping, ink, and mobile Safari audit (or report a clean pass). |

### Triage Detection Script (Monorepo & Hoisting Safe)

```bash
# 1. Run from the consuming app directory (e.g. repo root or apps/web in a monorepo).
#    Check dependency declaration cleanly across all 4 dependency fields (ignores package name and overrides):
node --input-type=module -e 'import fs from "node:fs"; const p = JSON.parse(fs.readFileSync("package.json", "utf8")); const fields = ["optionalDependencies", "dependencies", "devDependencies", "peerDependencies"]; const hit = fields.find((k) => p[k] && typeof p[k] === "object" && Object.hasOwn(p[k], "@nocoo/basalt")); const spec = hit ? p[hit]["@nocoo/basalt"] : null; console.log("declared:", hit ? (spec === "" ? "*" : spec) : "NONE"); console.log("declaredIn:", hit ?? "NONE"); console.log("react:", p.dependencies?.react ?? p.peerDependencies?.react ?? "NONE");'

# 2. If declared, resolve the installed ESM package directory (works with ESM-only exports, hoisting, workspaces & pnpm):
node --input-type=module -e 'import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; let entryDir = ""; try { entryDir = path.dirname(fileURLToPath(import.meta.resolve("@nocoo/basalt"))); } catch {} for (const start of entryDir ? [entryDir, process.cwd()] : [process.cwd()]) { let cur = start; while (true) { for (const f of start === entryDir ? [path.join(cur, "package.json")] : [path.join(cur, "node_modules/@nocoo/basalt/package.json")]) { if (fs.existsSync(f)) { const pkg = JSON.parse(fs.readFileSync(f, "utf8")); if (pkg.name === "@nocoo/basalt") { console.log("installed:", pkg.version, "dir:", path.dirname(f)); process.exit(0); } } } const parent = path.dirname(cur); if (parent === cur) break; cur = parent; } } console.log("installed: NOT_INSTALLED");'

# 3. Select the track using declaration presence for A, then INSTALLED semver vs v3.10.4 for B/C (independently of code scans):
#    - declared: NONE -> Case A (Onboard a Project), even if native HTML controls exist.
#    - declared present but installed: NOT_INSTALLED -> install/resolve workspace dependencies first (preserve optionalDependencies intent if declaredIn is optionalDependencies), then re-run step 2 to get installed semver.
#    - installed < v3.10.4, OR owned app UI has confirmed bare controls / legacy widgets -> Case B (Upgrade & Self-Audit; skip version bump if installed >= v3.10.4; if installed > v3.10.4, reconcile with the installed package's ai/ docs before editing).
#    - installed >= v3.10.4 with no legacy widget migration -> Case C (Audit & Strip Overrides).
```

- **Always (all cases)**: Keep `AGENTS.md` / `CLAUDE.md` synced idempotently with `https://basaltui.com/agents.md` (or note deferred sync when offline).
- **Core principle**: Use official `@nocoo/basalt` primitives out of the box without visual `className` overrides (`bg-*`, `border*`, `ring-*`, `rounded-*`, `shadow-*`, slot `p-*`) or owned private `.basalt-*` CSS.

### Universal One-Click Router Prompt (For Humans)

<!-- prompt:router:start -->
Retrieve Basalt prompts: prefer the consuming app's installed `<basaltDir>/ai/PROMPTS.md` if already on `@nocoo/basalt` v3.10.4, otherwise fetch `https://basaltui.com/prompts.md` (if offline and unavailable locally, ask the user to paste `Copy prompts.md`).
First run '## Agent Situation Triage (Read This First)' from the consuming app directory (supporting monorepos) and select exactly one track in order:
- Case A: `@nocoo/basalt` is NOT declared in the consuming app's `package.json` (`dependencies`, `devDependencies`, `peerDependencies`, or `optionalDependencies`) -> follow ONLY '## Onboard a Project'.
- Case B: `@nocoo/basalt` is declared and (after resolving/installing) the installed version is `< v3.10.4` (semver) OR owned app UI has confirmed legacy/bare HTML migration work -> follow ONLY '## Upgrade & Self-Audit'.
- Case C: `@nocoo/basalt` is declared and the installed version is `>= v3.10.4` with no legacy widget migration needed -> follow ONLY '## Audit & Strip Overrides'.
Report which workspace, installed version, and case matched, execute that track end-to-end (preserving explicit button types, form submit/reset, refs, and third-party controls), verify typecheck + build, and summarize changes.
<!-- prompt:router:end -->

---

## Onboard a Project

> **First-time setup** — Installs `@nocoo/basalt`, wires the stylesheet and root provider contracts, enforces retrieval-over-memory from installed `ai/` docs, and syncs `AGENTS.md` idempotently.

<!-- prompt:onboard:start -->
Onboard this consuming application to @nocoo/basalt (v3.10.4) and follow the official Basalt design contract end-to-end.

## 1. Verify Prerequisites & Install First
- Identify the consuming app directory (repo root or monorepo workspace such as `apps/web`) and its package manager (`bun`, `pnpm`, `npm`, or `yarn`).
- Confirm `react` and `react-dom` are `^19`, then install `@nocoo/basalt` (`DatePicker` and `DataTable` are built-in; install a charting library such as `recharts` only if the app renders charts):
```bash
bun add @nocoo/basalt
# or: npm install @nocoo/basalt
```

## 2. Read Installed Ground Truth Before Writing Component Code
- Resolve the installed `@nocoo/basalt` directory from the consuming app and read its shipped docs: `ai/registry.json`, `ai/DESIGN.md`, `ai/INTEGRATION.md`, `ai/RECIPES.md`, `ai/PROMPTS.md`, and `ai/USAGE.md` (plus `.d.ts` declarations or sourcemap sources for inline prop details omitted from summary tables).
- When online, raw Markdown endpoints are also available: `https://basaltui.com/llms.txt`, `https://basaltui.com/setup.md`, `https://basaltui.com/agents.md`, `https://basaltui.com/prompts.md`, `https://basaltui.com/ui/<slug>.md`, `https://basaltui.com/ui/overview/<category>.md`, and `https://basaltui.com/templates/<slug>.md`.
- Never guess component props, CSS token names, or subpaths from memory; verify every import against `ai/registry.json`.

## 3. Configure Stylesheet Contract & Root Providers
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
- Wrap the app root with `ThemeProvider`, optional `AccentProvider`, `LinkProvider` (when using a client router such as React Router or Next.js `Link` so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` navigate without full reloads), and ONE global `<Toaster />` without an `id`.
- Configure mobile/Safari root metadata & CSS: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`, light/dark `theme-color` (`#f2f2f2` / `#131313`, or Next.js `export const viewport`), `html { background-color: hsl(var(--basalt-background)); }`, and `html, body, #root { min-height: 100%; }`.
- In Next.js App Router, isolate providers and interactive Basalt components inside `"use client"` modules.
- Compose application screens on Basalt's matte L0–L3 ladder: `<AppShell>` (defaults to `layout="responsive"`; pass `layout="workspace"` explicitly only for bottom-pinned chat/canvas views) -> `Sidebar` (`hidden md:flex`) + `SidebarDrawer` + `AppHeader` (defaults to `sticky="mobile"` and `titleAs="h1"`; pass `titleAs="span"` whenever `PageHeader` renders the page `<h1>`) + direct-child `<ContentIsland>` (L1, owns responsive outer margins automatically — no manual wrapper `<div>`) -> `LayerCard` (L2) -> `LayerCard.Well`.

## 4. Mandatory Basalt Design Invariants (Use Primitives Without Overrides)
- **Use Basalt primitives everywhere in owned app UI**: avoid bare `<select>`, `<input>`, `<textarea>`, `<button>`, `<dialog>`, `<table>`, `<progress>`, or custom modals/dropdowns when a Basalt component fits.
- **No visual overrides on primitives**: let Basalt components own their background, inward `ring-1 ring-inset` perimeter, `superellipse(1.6)` radius + concentric `--basalt-nested-radius`, slot padding, and shadow. Pass ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans).
- **Zero glassmorphism or raw palettes**: never use `backdrop-blur`, raw `shadow-sm/md/lg`, or raw Tailwind colors (`bg-gray-*`, `bg-white`, `text-slate-*`, `text-red-*`). Use only `--basalt-*` semantic tokens.
- **Semantic ink vs solid fill**: use `text-basalt-danger` for error/negative text and icons; reserve `bg-basalt-danger-solid` + `text-basalt-danger-solid-foreground` strictly for solid button/badge fills.
- **4px spacing ladder & proximity**: step layout spacing in 4px multiples (`4/8/12/16/24/32px`), outer >= inner, within-group < between-group (>= 2:1); use `<LayerCard.Empty />` directly and never stack `mt-*` inside `DialogContent`/`SheetContent`.
- **Anti-clipping**: prefer `LayerCard.Well` for recessed sections inside a card; when wrapping a top-level `LayerCard` in a custom `overflow-*` container, include `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).
- **Mobile shell, drawers & safe areas**: use `SidebarDrawer` for mobile navigation, `SheetBody` for scrollable sheets, `dvh` instead of `h-screen`/`100vh`, explicit `grid-cols-1` base on responsive grids, and `--basalt-safe-*` tokens (`pb-basalt-safe-bottom` / `bottom-[calc(var(--basalt-space-4)+var(--basalt-safe-bottom))]`) on custom fixed bottom bars.
- **Scope & safety guardrails**: Edit ONLY owned application UI—preserve third-party controlled widgets (payment/auth SDKs), chart SVG/canvas internals, exempt marketing/landing compositions (`ai/DESIGN.md`), `<input type="hidden">`, and unrelated external library CSS. Review functional, layout, and state-driven classes before deleting them, and record justified exceptions.
- **Preserve form & interaction behavior**: Basalt `<Button>` defaults to `type="button"`, whereas an untyped native `<button>` inside `<form>` defaults to `type="submit"`. Preserve explicit `type="button"` (e.g. Cancel, toggles) and `type="reset"`, map untyped/implicit-submit native form buttons to explicit `type="submit"`, and preserve `name`/`value`, form association, refs, handlers, validation, focus return, and responsive visibility/sizing.
- **Intentional control exceptions**: Basalt's own control-internal `2px`/`6px` micro-geometry (focus offset, 34px `row-y`, concentric `menu-inset`, capsule optical insets) is documented in `ai/DESIGN.md`—do not break internal component tokens.

## 5. Persist Repo Rules & Verify
- **Idempotent `AGENTS.md` / `CLAUDE.md` sync**: Fetch `https://basaltui.com/agents.md` and replace the existing `<!-- basalt:start -->` ... `<!-- basalt:end -->` block in place (append only if absent; preserve all surrounding rules; flag malformed/duplicate markers). If offline and the fetch fails, use the installed package's `ai/` docs, report deferred `AGENTS.md` sync, and do not fail the session.
- Run TypeScript typecheck, production build, and verify rendered screens in Light mode, Dark mode, and 390px mobile viewport (zero clipped borders/shadows, zero horizontal overflow, working forms/navigation).
<!-- prompt:onboard:end -->

---

## Upgrade & Self-Audit

> **Migration & hygiene** — Upgrades `@nocoo/basalt` when below target, runs root-discovering `rg` scans to replace bare controls (like `<select>` and `<button>`) with exact subpaths, prunes redundant CSS/slot overrides, and preserves form behavior.

<!-- prompt:upgrade:start -->
Upgrade this consuming application to @nocoo/basalt (v3.10.4) when below target and run a complete Basalt compliance self-audit to eliminate bare/hand-rolled controls, redundant CSS overrides, and corner/spacing/contrast drift.

## Phase 1 — Upgrade Package & Refresh Ground Truth
- Operate from the consuming app directory (handle monorepos). If installed `@nocoo/basalt` is below `v3.10.4`, upgrade it first; if already at `v3.10.4`, skip the version bump; if newer than `v3.10.4`, reconcile with the installed package's `ai/` docs before editing.
- Read installed `ai/COMPATIBILITY.md`, `ai/DESIGN.md`, `ai/INTEGRATION.md`, and `ai/registry.json` (or fetch `https://basaltui.com/ui/<slug>.md` when online).
- Verify root setup invariants:
  - Tailwind v4 imports `@nocoo/basalt/styles` BEFORE `@import "tailwindcss"` (or uses `@nocoo/basalt/styles/standalone` exclusively).
  - Exactly ONE `<Toaster />` is mounted at the app root (without an `id`).
  - When the app uses a client router, `LinkProvider` is mounted with a `render` adapter so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` avoid full reloads.
- **Idempotent `AGENTS.md` / `CLAUDE.md` sync**: Fetch `https://basaltui.com/agents.md` and replace the existing `<!-- basalt:start -->` ... `<!-- basalt:end -->` block in place (append only if absent; preserve all surrounding rules; flag malformed/duplicate markers). If offline and the fetch fails, use the installed package's `ai/` docs, report deferred `AGENTS.md` sync, and do not fail the session.

## Phase 2 — Run Deterministic Self-Audit Scans
Run every scan independently from the consuming app directory (never chain `rg` with `&&`, because 0 matches returns exit code 1). Inspect every hit as a candidate and also review multiline JSX, aliased imports, spreads, and class helpers:
```bash
# Run from the consuming app directory (e.g. repo root or apps/web in a monorepo).
ROOTS=(); for d in src app pages components styles; do if [ -d "$d" ]; then ROOTS+=("$d"); fi; done
[ "${#ROOTS[@]}" -gt 0 ] || { echo "No source roots found; set ROOTS=(...) explicitly." >&2; exit 2; }
SCAN_ERRORS=0
scan() {
  local label="$1"; shift
  echo "=== $label ==="
  local rc=0
  rg "$@" "${ROOTS[@]}" || rc=$?
  if [ "$rc" -gt 1 ]; then SCAN_ERRORS=1; echo "SCAN_ERROR ($rc): $label" >&2; fi
}
scan "Bare HTML & hand-rolled controls" -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\b|role=(\{)?["\x27]?(listbox|combobox|dialog|alertdialog|menu|tablist|switch)\b|fixed inset-0'
scan "Raw palettes, shadows & glass" -n '(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|(^|[^[:alnum:]_-])(bg-white|bg-black|shadow-(xs|sm|md|lg|xl|2xl))([^[:alnum:]_-]|$)|(^|[^[:alnum:]_-])backdrop-blur\b'
scan "Component & slot className overrides" -n -U '<(LayerCard(\.(Body|Header|Footer|Well))?|Button|LinkButton|Input|Select|SelectTrigger|Textarea|DialogContent|AlertDialogContent|SheetContent|Badge|StatCard|Field|TabsContent|Empty|Banner|DataTable|SectionRule)\b(?:<[A-Za-z0-9_.,\s|&]+>)?(?:=>|[^>]){0,240}?className='
scan "Arbitrary & off-4px spacing" -n '(p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|ms|me|ml|mr|gap|space-y|space-x|rounded|text|h|w)-\[[0-9]|(^|[^[:alnum:]_-])(p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|gap|space-y|space-x)-(0\.5|1\.5|2\.5|3\.5)([^[:alnum:]_-]|$)|basalt-space-(xs|md)'
scan "Private Basalt CSS & !important" -n '(\.basalt-|\[data-basalt-|\[data-slot=|!important)' --glob '*.css'
scan "Solid fill tokens used as text ink" -n '(^|[^[:alnum:]_-])text-basalt-(danger|warning|success|info)-solid([^[:alnum:]_-]|$)'
scan "Structural border-basalt-border on interactive controls" -n -U '<(Button|LinkButton|SelectTrigger|Input|Textarea|Toggle)\b(?:=>|[^>]){0,240}?border-basalt-border'
scan "100vh / h-screen viewport units" -n '(^|[^[:alnum:]_-])(min-|max-)?h-screen([^[:alnum:]_-]|$)|100vh'
scan "ContentIsland overflow overrides" -n -U '<ContentIsland\b(?:=>|[^>]){0,240}?(?:^|[\s"\x27])overflow-(auto|hidden|scroll|y-auto|x-auto)'
scan "Fixed bottom bars missing safe-area" -n '(^|[^[:alnum:]_-])fixed\b[^"\x27\n]*\bbottom-(0|[1-9]|px|basalt-[0-9])'
scan "Hand-rolled left Sheet navigation" -n -U '<SheetContent\b(?:=>|[^>]){0,240}?side=["\x27]left["\x27]'
scan "Responsive grids (verify base grid-cols-1)" -n 'className="([^"]*\s)?grid\b[^"]*\b(sm|md|lg|xl):grid-cols-'
[ "$SCAN_ERRORS" -eq 0 ] || { echo "Incomplete audit: one or more scans failed (exit >= 2)." >&2; exit 2; }
```

## Phase 3 — Eliminate Bare HTML & Hand-Rolled Controls (Owned UI Only)
Inspect every candidate from the bare-control scan and replace owned custom/native controls using exact module subpaths:
- `<select>`, `<option>`, custom value dropdown -> `Select` from `@nocoo/basalt/components/select`; `Combobox` from `@nocoo/basalt/components/combobox`; `MultiSelect` from `@nocoo/basalt/components/multi-select` — Value selection only (`Select` single pick, `Combobox` searchable, `MultiSelect` multi-tag). Keep action menus on `DropdownMenu`.
- `role="menu"`, action dropdowns, anchored overlays, hints -> `DropdownMenu` from `@nocoo/basalt/components/dropdown-menu`; `Popover` from `@nocoo/basalt/components/popover`; `Tooltip` from `@nocoo/basalt/components/tooltip` — Preserve command/action menu semantics (`DropdownMenu`) instead of converting action menus into value pickers.
- `<input>` (text, password, search, date) -> `Input` from `@nocoo/basalt/components/input`; `SensitiveInput` from `@nocoo/basalt/components/sensitive-input`; `InputGroup` from `@nocoo/basalt/components/input-group`; `DatePicker` from `@nocoo/basalt/components/date-picker`; `Field` from `@nocoo/basalt/components/field`; `Label` from `@nocoo/basalt/components/label` — Wrap inputs in `Field` + `Label` (`htmlFor`) so validation wires `aria-invalid` and `aria-describedby`. Keep `<input type="hidden">` native.
- checkbox, radio, switch, range slider -> `Checkbox` from `@nocoo/basalt/components/checkbox`; `RadioGroup, Radio` from `@nocoo/basalt/components/radio`; `Switch` from `@nocoo/basalt/components/switch`; `Slider` from `@nocoo/basalt/components/slider` — Replace custom `role="switch"` / `role="checkbox"` divs and bare native `<input type="checkbox|radio|range">`.
- `<textarea>` -> `Textarea` from `@nocoo/basalt/components/textarea` — Supports natural growth, `autoResize`, and shared error/focus styling.
- `<button>`, action `<a>`, segmented toggles -> `Button, LinkButton` from `@nocoo/basalt/components/button`; `SegmentControl` from `@nocoo/basalt/components/segment-control`; `ToggleGroup` from `@nocoo/basalt/components/toggle-group` — Basalt `Button` defaults to `type="button"`, whereas an untyped native `<button>` inside `<form>` defaults to `type="submit"`. Preserve explicit `type="button"` (e.g. Cancel, toggles) and `type="reset"`, and map untyped/implicit-submit native form buttons to explicit `type="submit"`. Wire `LinkProvider` when using a client router.
- `role="tablist"`, tab panels, disclosures -> `Tabs` from `@nocoo/basalt/components/tabs`; `Accordion` from `@nocoo/basalt/components/accordion`; `Collapsible` from `@nocoo/basalt/components/collapsible` — Keep tab-panel keyboard semantics (`Tabs`) distinct from segmented value toggles (`SegmentControl`).
- `<dialog>`, `fixed inset-0` modals & drawers -> `Dialog` from `@nocoo/basalt/components/dialog`; `AlertDialog` from `@nocoo/basalt/components/alert-dialog`; `ConfirmDialog` from `@nocoo/basalt/components/confirm-dialog`; `Sheet` from `@nocoo/basalt/components/sheet` — `DialogContent`, `AlertDialogContent`, and `SheetContent` own `flex-col gap-basalt-layout` (16px) and focus trapping.
- `<table>`, custom data grids -> `Table` from `@nocoo/basalt/components/table`; `DataTable` from `@nocoo/basalt/components/data-table`; `TablePager` from `@nocoo/basalt/components/table-pager` — Use `Table` for static tabular data; `DataTable` provides built-in sorting, filtering, selection, pagination, and single-layer empty/error cells.
- `<progress>`, `<meter>`, custom bars -> `Progress` from `@nocoo/basalt/components/progress`; `Meter` from `@nocoo/basalt/components/meter` — Meets WCAG SC 1.4.11 non-text contrast in light and dark modes.
- Hand-rolled empty, loading, upload, alert & toast -> `Empty` from `@nocoo/basalt/components/empty`; `LayerCard` from `@nocoo/basalt/components/layer-card`; `Skeleton` from `@nocoo/basalt/components/skeleton`; `Banner` from `@nocoo/basalt/components/banner`; `FileDropzone` from `@nocoo/basalt/components/file-dropzone`; `UploadQueue` from `@nocoo/basalt/components/upload-queue`; `Toaster, toast` from `@nocoo/basalt/components/toast` — Use `LayerCard.Empty` (via `LayerCard`) inside cards; mount one global `<Toaster />` without an `id`; call `toast(message)` with a required message argument.
- For `Select` + `Field`, place `<Field label=... htmlFor=... error=...>` inside `<Select>` wrapping `<SelectTrigger id=...>` as its direct child (with `<SelectContent>` as `Field`'s sibling) so label activation and `aria-invalid`/`aria-describedby` reach the trigger.
- **Scope & safety guardrails**: Edit ONLY owned application UI—preserve third-party controlled widgets (payment/auth SDKs), chart SVG/canvas internals, exempt marketing/landing compositions (`ai/DESIGN.md`), `<input type="hidden">`, and unrelated external library CSS. Review functional, layout, and state-driven classes before deleting them, and record justified exceptions.
- **Preserve form & interaction behavior**: Basalt `<Button>` defaults to `type="button"`, whereas an untyped native `<button>` inside `<form>` defaults to `type="submit"`. Preserve explicit `type="button"` (e.g. Cancel, toggles) and `type="reset"`, map untyped/implicit-submit native form buttons to explicit `type="submit"`, and preserve `name`/`value`, form association, refs, handlers, validation, focus return, and responsive visibility/sizing.
- **Intentional control exceptions**: Basalt's own control-internal `2px`/`6px` micro-geometry (focus offset, 34px `row-y`, concentric `menu-inset`, capsule optical insets) is documented in `ai/DESIGN.md`—do not break internal component tokens.

## Phase 4 — Strip Unnecessary CSS Overrides & Redundant Classes
Audit every `className` passed to a Basalt component/slot and every owned stylesheet, then DELETE anything redundant or conflicting:
- **Remove duplicate component styling & border mismatches**: delete caller `bg-*`, default `text-*` colors, `border*` (especially structural `border-basalt-border` passed onto `Button`/`SelectTrigger`/`Input`/`Toggle`, which creates mixed heavy/light sibling borders), `ring-*`, `rounded-*`, `shadow-*`, and focus-ring classes on `LayerCard`, `Button`, `LinkButton`, `Input`, `SelectTrigger`, `Textarea`, `Toggle`, `DialogContent`, `AlertDialogContent`, `SheetContent`, `Badge`, `StatCard`, `Banner`, and `DataTable`. Keep ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans). Use `variant="ghost"` for secondary toolbar icon buttons and `<SegmentControl fullWidth appearance="surface" />` instead of two hand-wired outline buttons.
- **Remove slot-padding overrides & double padding**:
  - Delete padding overrides (`p-*`, `px-*`, `py-*`, `ps-*`, `pe-*`, `sm:p-*`) on `LayerCard.Body`, `LayerCard.Header`, `LayerCard.Footer`, and `DialogContent`.
  - Replace `<LayerCard.Body><Empty ... /></LayerCard.Body>` with `<LayerCard.Empty ... />`.
  - Ensure single-cell `colSpan` empty/loading/error `<TableCell>` elements set `p-0` so `<Empty>` does not double-pad.
  - Remove redundant `mt-basalt-layout` on first-child field/content wrappers inside `DialogContent`, `AlertDialogContent`, and `SheetContent` (they own `flex-col gap-basalt-layout` = 16px).
  - Remove redundant `space-y-basalt-card` overrides on `<SectionRule>`.
- **Delete owned private CSS & `!important` hacks**: remove custom CSS selectors targeting `.basalt-*`, `[data-basalt-*]`, or `[data-slot=*]` and owned `!important` overrides.
- **Remove raw Tailwind palettes, raw shadows, and glassmorphism**: replace `bg-gray-*` / `bg-white` / `text-slate-*` / `text-lime-*` / `text-red-*` / `shadow-sm/md/lg` / `backdrop-blur` with Basalt semantic tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`, `shadow-basalt-*`).

## Phase 5 — Verify Corners, Spacing, Contrast, Anti-Clipping & Accessibility
- **Continuous & concentric corners**: remove all `rounded-*` overrides on Basalt primitives so `superellipse(1.6)` and `--basalt-nested-radius` apply automatically; custom owned wrappers must use `rounded-basalt-*`.
- **Semantic ink contrast**: verify zero confirmed UI misuse from the solid-ink scan (replace `text-basalt-danger-solid` on text/icons with `text-basalt-danger`; keep valid `text-basalt-*-solid-foreground` white text on solid fills intact).
- **4px spacing ladder & proximity**: verify layout spacing uses 4px multiples (`4/8/12/16/24/32px`), outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack), and within-group < between-group (>= 2:1).
- **Anti-clipping**: replace recessed nested `<LayerCard>` inside `<LayerCard>` with `<LayerCard.Well>`; for any custom `overflow-hidden` / `overflow-auto` wrapper around a top-level `LayerCard`, add `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).
- **Accessibility**: `AppHeader` defaults to `<h1>` (`titleAs="h1"`); pass `titleAs="span"` whenever `PageHeader` or page content renders the page `<h1>` (exactly one `<h1>` per page). Verify `Label-in-Name` and visible keyboard focus.
- **Mobile shell, drawers & Safari immersion (< 768px without changing >= 768px)**:
  - Ensure `viewport-fit=cover`, light/dark `theme-color` (`#f2f2f2` / `#131313`), `html { background-color: hsl(var(--basalt-background)); }`, and `min-height: 100%` (no root `height: 100%` lock or `overflow-x: hidden|clip` on `html`/`body`).
  - Use default `<AppShell>` (`layout="responsive"`, keeping `layout="workspace"` explicitly only on bottom-pinned chat/composer/canvas views), remove manual outer padding wrapper `<div>`s around direct `<AppMain><ContentIsland>` children, and remove unprefixed `overflow-*` overrides on `<ContentIsland>`.
  - Use default `AppHeader` (`sticky="mobile"` — L0 outside island, L1 inside `edge-to-edge` island; single header on immersive routes), migrate hand-rolled left `<SheetContent side="left">` navigation to `SidebarDrawer`, use `<SheetBody>` for long sheets, replace `h-screen`/`100vh` with `dvh`, add explicit `grid-cols-1` on responsive grids, and offset custom `fixed bottom-*` bars with `var(--basalt-safe-bottom)` (never deprecated Tailwind `theme()`).

## Phase 6 — Final Verification & Audit Report
1. Re-run the Phase 2 scan script and confirm `SCAN_ERRORS=0` with zero unresolved UI violations.
2. Run the project's lint, TypeScript typecheck, unit tests, and production build; exercise form submission, client navigation, and modal focus return.
3. Visually verify Light mode, Dark mode, `1280×800` desktop parity, and 3 mobile WebKit viewports (`320×568`, `390×844`, `734×343` landscape): assert core content `getBoundingClientRect().right <= innerWidth + 1` (never rely only on `documentElement.scrollWidth` because `[data-basalt-island]` clips overflow), sticky header reachability after scrolling `600px`, and drawer/sheet bottom reachability.
4. Report: (a) source roots scanned, (b) bare/hand-rolled controls replaced (plus justified exceptions), (c) redundant CSS rules and `className` overrides deleted, and (d) contrast/spacing/a11y/mobile Safari fixes verified.
<!-- prompt:upgrade:end -->

---

## Audit & Strip Overrides

> **Zero-override cleanup** — Focused 6-zone self-audit covering corners, 4px spacing & slot padding, card anti-clipping, matte ink contrast, zero-override primitive usage, and mobile Safari shell/safe-area compliance across all source roots.

<!-- prompt:clean-usage:start -->
Self-audit and clean up this @nocoo/basalt (v3.10.4) consumer codebase. Core principle: use official @nocoo/basalt primitives out of the box and remove all unnecessary visual overrides, slot-padding hacks, redundant classes, and hand-rolled controls.

Reference contract: installed `ai/DESIGN.md` + `ai/registry.json` and `https://basaltui.com/prompts`.

## Rules: Keep Layout Classes Only, Strip All Visual Overrides
- **Allowed on Basalt primitives**: structural layout positioning (`w-full`, `flex-1`, `min-w-0`, `shrink-0`, grid/flex placement) and documented component props (`variant`, `size`, `padding`, `divided`, `attached`).
- **Forbidden on Basalt primitives**: redundant `bg-*`, default `text-*` colors, `border*`, `ring-*`, `rounded-*`, `shadow-*`, `backdrop-blur`, arbitrary `p-[*]`/`h-[*]`, directional/responsive slot padding overrides (`LayerCard.Body`/`Header`/`Footer`/`Well`, `DialogContent`), and owned private CSS targeting `.basalt-*` / `[data-basalt-*]` / `[data-slot=*]` or `!important`.
- **Scope & safety guardrails**: Edit ONLY owned application UI—preserve third-party controlled widgets (payment/auth SDKs), chart SVG/canvas internals, exempt marketing/landing compositions (`ai/DESIGN.md`), `<input type="hidden">`, and unrelated external library CSS. Review functional, layout, and state-driven classes before deleting them, and record justified exceptions.
- **Preserve form & interaction behavior**: Basalt `<Button>` defaults to `type="button"`, whereas an untyped native `<button>` inside `<form>` defaults to `type="submit"`. Preserve explicit `type="button"` (e.g. Cancel, toggles) and `type="reset"`, map untyped/implicit-submit native form buttons to explicit `type="submit"`, and preserve `name`/`value`, form association, refs, handlers, validation, focus return, and responsive visibility/sizing.
- **Intentional control exceptions**: Basalt's own control-internal `2px`/`6px` micro-geometry (focus offset, 34px `row-y`, concentric `menu-inset`, capsule optical insets) is documented in `ai/DESIGN.md`—do not break internal component tokens.
- **Idempotent `AGENTS.md` / `CLAUDE.md` sync**: Fetch `https://basaltui.com/agents.md` and replace the existing `<!-- basalt:start -->` ... `<!-- basalt:end -->` block in place (append only if absent; preserve all surrounding rules; flag malformed/duplicate markers). If offline and the fetch fails, use the installed package's `ai/` docs, report deferred `AGENTS.md` sync, and do not fail the session.

## Run All 6 Zone Scans Independently
Run from the consuming app directory (`SCAN_ERRORS=0` ensures complete coverage across `src/`, `app/`, `pages/`, `components/`, `styles/`), and also review multiline JSX, compound slots, aliases, spreads, and class helpers:
```bash
# Run from the consuming app directory (e.g. repo root or apps/web in a monorepo).
ROOTS=(); for d in src app pages components styles; do if [ -d "$d" ]; then ROOTS+=("$d"); fi; done
[ "${#ROOTS[@]}" -gt 0 ] || { echo "No source roots found; set ROOTS=(...) explicitly." >&2; exit 2; }
SCAN_ERRORS=0
scan() {
  local label="$1"; shift
  echo "=== $label ==="
  local rc=0
  rg "$@" "${ROOTS[@]}" || rc=$?
  if [ "$rc" -gt 1 ]; then SCAN_ERRORS=1; echo "SCAN_ERROR ($rc): $label" >&2; fi
}
scan "Raw Tailwind & arbitrary radii" -n '(^|[^[:alnum:]_-])rounded-(none|xs|sm|md|lg|xl|2xl|3xl|\[[^\]]+\])([^[:alnum:]_-]|$)'
scan "Radius overrides on Basalt primitives" -n -U '<(LayerCard|Button|LinkButton|Input|SelectTrigger|Textarea|DialogContent|SheetContent|Badge)\b(?:=>|[^>]){0,240}?rounded-'
scan "Arbitrary & off-4px spacing" -n '(p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|ms|me|ml|mr|gap|space-y|space-x|rounded|text|h|w)-\[[0-9]|(^|[^[:alnum:]_-])(p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|gap|space-y|space-x)-(0\.5|1\.5|2\.5|3\.5)([^[:alnum:]_-]|$)|basalt-space-(xs|md)'
scan "Component & slot-padding overrides" -n -U '<(LayerCard(\.(Body|Header|Footer|Well))?|Button|LinkButton|Input|Select|SelectTrigger|Textarea|DialogContent|AlertDialogContent|SheetContent|Badge|StatCard|Field|TabsContent|Empty|Banner|DataTable|SectionRule)\b(?:<[A-Za-z0-9_.,\s|&]+>)?(?:=>|[^>]){0,240}?className='
scan "Border/ring/shadow/bg overrides on LayerCard" -n -U '<LayerCard\b(?:=>|[^>]){0,240}?className=(?:=>|[^>]){0,160}?\b(border|ring-|shadow-|bg-)'
scan "Overflow wrappers to check for >= 4px clearance" -n 'overflow-(hidden|auto|x-auto|y-auto)'
scan "Solid fill tokens used as text ink" -n '(^|[^[:alnum:]_-])text-basalt-(danger|warning|success|info)-solid([^[:alnum:]_-]|$)'
scan "Raw palettes, shadows & glass" -n '(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|(^|[^[:alnum:]_-])(bg-white|bg-black|shadow-(xs|sm|md|lg|xl|2xl))([^[:alnum:]_-]|$)|(^|[^[:alnum:]_-])backdrop-blur\b'
scan "Bare HTML & hand-rolled controls" -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\b|role=(\{)?["\x27]?(listbox|combobox|dialog|alertdialog|menu|tablist|switch)\b|fixed inset-0'
scan "Structural border-basalt-border on interactive controls" -n -U '<(Button|LinkButton|SelectTrigger|Input|Textarea|Toggle)\b(?:=>|[^>]){0,240}?border-basalt-border'
scan "Private Basalt CSS & !important" -n '(\.basalt-|\[data-basalt-|\[data-slot=|!important)' --glob '*.css'
scan "100vh / h-screen viewport units" -n '(^|[^[:alnum:]_-])(min-|max-)?h-screen([^[:alnum:]_-]|$)|100vh'
scan "ContentIsland overflow overrides" -n -U '<ContentIsland\b(?:=>|[^>]){0,240}?(?:^|[\s"\x27])overflow-(auto|hidden|scroll|y-auto|x-auto)'
scan "Fixed bottom bars missing safe-area" -n '(^|[^[:alnum:]_-])fixed\b[^"\x27\n]*\bbottom-(0|[1-9]|px|basalt-[0-9])'
scan "Hand-rolled left Sheet navigation" -n -U '<SheetContent\b(?:=>|[^>]){0,240}?side=["\x27]left["\x27]'
scan "Responsive grids (verify base grid-cols-1)" -n 'className="([^"]*\s)?grid\b[^"]*\b(sm|md|lg|xl):grid-cols-'
[ "$SCAN_ERRORS" -eq 0 ] || { echo "Incomplete audit: one or more scans failed (exit >= 2)." >&2; exit 2; }
```

## Zone-by-Zone Do / Don't Checklist
### 1. Continuous & Concentric Corners
- **DO**: Use built-in Basalt radius & concentric nesting — Keep `LayerCard` (12px), `Button`/`Input` (8px), compact chips (6px), and capsules (`full`) at their native radius without `className` overrides.
- **DON'T**: Overriding primitives with raw Tailwind or mismatched radii — Passing `rounded-xl` / `rounded-2xl` / `rounded-[14px]` onto `LayerCard`, `Button`, or `Input` breaks `superellipse(1.6)` curvature.

### 2. 4px Spacing Ladder, Proximity & Visible Edges
- **DO**: Outer >= inner, 2:1 proximity, single owner per boundary — Page sections 24px (16px on mobile) >= card grids 16×16px >= card body 16px > inner list stacks 12px > label/copy pairs 4–8px.
- **DON'T**: Double padding, gap+margin stacking, off-4px drift & flat cadence — Nesting `<Empty />` inside `<LayerCard.Body>` (16+24 = 40px double padding) or adding `mt-basalt-layout` inside `DialogContent` (16+16 = 32px stacked).

### 3. Card Perimeter, Nesting & Anti-Clipping
- **DO**: Use LayerCard + LayerCard.Well cleanly without border/shadow hacks — Render `<LayerCard>` with default surface styling — never add `border`, `ring-1`, `bg-white`, or `shadow-md`.
- **DON'T**: Wrapping cards flush in overflow-hidden or re-painting borders/shadows — Wrapping a top-level `<LayerCard>` inside `<div className="overflow-hidden p-0">` slices off outer drop shadows and focus rings along the clipped edge.

### 4. Matte Surfaces, Semantic Ink & Zero Glass
- **DO**: Matte L0–L3 surfaces + semantic ink tokens (>= 4.5:1) — Use `text-basalt-danger` for validation errors and negative trends (5.18–7.01:1 across L0–L2 light and dark).
- **DON'T**: Solid fill tokens as text, raw Tailwind colors, or glassmorphism — Using `text-basalt-danger-solid` on text or icons drops contrast on dark `--basalt-card` to 3.65:1 (2.99–3.87:1 across dark surfaces — WCAG AA fail).

### 5. Use Native Basalt Primitives Without Overrides
- **DO**: Compose official primitives cleanly with zero visual overrides — Remove redundant `bg-*`, `border-basalt-border` on interactive controls (never downgrade `Button`/`SelectTrigger`/`Toggle` to structural divider borders), default `text-*` colors, `ring-*`, `rounded-*`, `shadow-*`, and focus-ring classes; keep ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans). Prefer `variant="ghost"` for secondary toolbar icon buttons and `<SegmentControl fullWidth appearance="surface" />` for full-width mode switchers.
- **DON'T**: Hand-rolling bare `<select>`/`<button>` or piling custom classes on primitives — Rendering bare `<select>`, `<input>`, `<button>`, `<dialog>`, or `<table>` bypasses Basalt focus rings, touch targets, ARIA wiring, and dark mode.

### 6. Mobile Shell, Safe Areas & Immersive Safari
- **DO**: Viewport-fit cover, L0 root bg, direct ContentIsland, SidebarDrawer & SheetBody — Configure `viewport-fit=cover`, light/dark `theme-color` (`#f2f2f2` / `#131313`), `html { background-color: hsl(var(--basalt-background)); }`, and `min-height: 100%` (never hard-lock `height: 100%` or `overflow-x: hidden/clip` on `html`/`body`).
- **DON'T**: Fixed workspace traps, hand-rolled drawers, missing safe-area & implicit grids — Leaving standard pages in `layout="workspace"` or passing `overflow-auto` to `ContentIsland` blocks Safari toolbar collapse and breaks mobile inset margins.

## Required Output
1. Apply minimal, behavior-preserving fixes across all 6 zones (do not rewrite business logic or alter >= 768px desktop layouts; preserve form submit/reset, refs, and third-party controls).
2. Re-run the scan script above and verify `SCAN_ERRORS=0` with zero unresolved UI violations.
3. Run typecheck, lint, and build, verify Light/Dark + `1280×800` desktop + mobile WebKit (`320×568`, `390×844`, `734×343` with element `getBoundingClientRect().right <= innerWidth + 1`), then report: source roots scanned, removed overrides/CSS, replaced bare controls (if any), mobile/Safari fixes, and justified exceptions.
<!-- prompt:clean-usage:end -->
