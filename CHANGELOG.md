# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Version headings list only versions published to npm as `@nocoo/basalt`; each
date is the npm publish date in Beijing time (UTC+8). Notes for versions that
were prepared but never published are folded into the next published version.

## [Unreleased]

## [3.10.5] - 2027-01-01

### Fixed

- Fix inset sizing and reduced motion

## [3.10.4] - 2027-01-01

### Fixed

- Fix mobile edge-to-edge and drawer

## [3.10.3] - 2027-01-01

### Added

- Harden mobile shell and safe areas
- Refine button and control spacing

### Changed

- Bump ws override 8.23.0 -> 8.23.4
- Keep @radix-ui/utils/dist/aria outside radix-ui chunk
- Update locked @swc/core version to 1.16.32
- Bump @radix-ui/react-tooltip 1.5.1 -> 1.5.3
- Bump @radix-ui/react-toggle-group 1.2.6 -> 1.2.8
- Bump @radix-ui/react-toggle 1.2.5 -> 1.2.7
- Bump @radix-ui/react-tabs 1.2.6 -> 1.2.8
- Bump @radix-ui/react-switch 1.4.6 -> 1.4.8
- Bump @radix-ui/react-slot 1.5.4 -> 1.5.6
- Bump @radix-ui/react-slider 1.7.1 -> 1.7.3
- Bump @radix-ui/react-separator 1.2.4 -> 1.2.6
- Bump @radix-ui/react-select 2.5.1 -> 2.5.3
- Bump @radix-ui/react-scroll-area 1.4.5 -> 1.4.7
- Bump @radix-ui/react-radio-group 1.5.6 -> 1.5.8
- Bump @radix-ui/react-progress 1.2.5 -> 1.2.7
- Bump @radix-ui/react-popover 1.4.1 -> 1.5.1
- Bump @radix-ui/react-label 2.1.21 -> 2.1.23
- Bump @radix-ui/react-hover-card 1.3.1 -> 1.3.3
- Bump @radix-ui/react-dropdown-menu 2.3.1 -> 2.3.3
- Bump @radix-ui/react-dialog 1.3.6 -> 1.3.8
- Bump @radix-ui/react-context-menu 2.5.1 -> 2.5.3
- Bump @radix-ui/react-collapsible 1.2.6 -> 1.2.8
- Bump @radix-ui/react-checkbox 1.4.6 -> 1.4.8
- Bump @radix-ui/react-avatar 1.3.5 -> 1.3.7
- Bump @radix-ui/react-alert-dialog 1.2.6 -> 1.2.8
- Bump @radix-ui/react-accordion 1.3.6 -> 1.3.8
- Bump lucide-react 1.94.0 -> 1.96.0
- Bump @vitejs/plugin-react 6.3.1 -> 6.4.0
- Bump cf 1.2.0 -> 1.4.0
- Bump vite 8.4.4 -> 8.4.6
- Bump @cloudflare/vite-plugin 2.2.0 -> 2.2.3
- Bump @swc/core 1.16.30 -> 1.16.32

### Fixed

- Ignore scroll-timeline animations
- Adopt mobile shell and layout gates
- Set base body size on basalt-ui
- Polish command palette and combobox
- Separate toc selection pill from rail
- Keep toc active rail border straight
- Stretch grid cards and donut legends
- Keep card perimeter over tables

## [3.10.2] - 2026-12-28

### Added

- Retire /api/live with 301 to /live.json

## [3.10.1] - 2026-12-28

### Added

- Add static /live.json liveness endpoint

## [3.10.0] - 2026-12-26

### Added

- Add `appearance?: "pill" | "surface"` and `fullWidth?: boolean` to `ToggleGroup` and `SegmentControl` (`ToggleGroupAppearance` / `SegmentControlAppearance`) for full-width recessed matte mode switchers.
- Add `--basalt-input-hover` and `--basalt-track-border` design tokens, plus `BASALT_FIELD_FOCUS_CLASS` / `FIELD_FOCUS_RING` (`.basalt-field-focus`) for single-ring theme-tinted field focus.
- Add `control-border-owner` AST design-audit rule and `/prompts` ripgrep scan blocking structural `border-basalt-border` overrides on interactive controls.

### Changed

- Refine `--basalt-input` from flat opaque gray to translucent hairline (`0 0% 10% / 0.22` light, `0 0% 93% / 0.2` dark) with subtle `--basalt-input-hover` progression and automatic `@media (prefers-contrast: more)` promotion back to >= 3:1.
- Upgrade text inputs, textareas, input groups, sensitive inputs, and picker triggers to single-ring theme-color focus (`border-color: hsl(var(--basalt-ring))` + soft 3px halo) with `forced-colors` `2px solid Highlight` fallback.
- Decouple textless micro-control boundaries (`Checkbox`, `Radio`, unchecked `Switch`, `Slider` track) onto dedicated high-contrast `--basalt-track-border`.

### Fixed

- Align `Toggle` (`variant="outline"`) resting border from `border-basalt-border` to `border-basalt-input` with `hover:border-basalt-input-hover`, matching neighboring buttons and select triggers.

## [3.9.0] - 2026-12-26

### Added

- Add `/prompts` page, `/prompts.md`, and `packages/basalt/ai/PROMPTS.md` with a one-click auto-triage router, five visual Do / Don't design-contract zones, and synced prompts for onboarding, upgrade self-audits, and stripping redundant CSS/class overrides.
- Wire `LinkButton` through `LinkProvider`, add logical RTL direction utilities across 11 components, and expand `.basalt-touch-target` coverage across small interactive primitives and default-density `AppHeader` actions.
- Add `useClipboardFeedback` hook, lazy `/ui` catalog grid with default-open search/filters, and orthogonal Basalt craft/quality/delivery skills.

### Changed

- Unify 4px spacing ladder, proximity cadence (within-group < between-group), and single-owner visible-edge boundaries across Dialog, Sheet, Empty, DataTable, ResourceList, Tabs, Accordion, Toast, Banner, DescriptionList, Meter, SectionRule, Sidebar, catalog docs, templates, and landing page.
- Add four-layer zero-layout-shift anti-clipping protection for cards: inward `ring-1 ring-inset` perimeter on `LayerCard` and `LayerCard.Well`, inset structured-card hairlines, suppressed nested drop shadows, and disclosure horizontal clearance.
- Optimize runtime and edge delivery: memoized provider contexts, rAF-throttled `SidebarResize` without transition lag, shared `TooltipProvider`, `DataTable` `Set` selection and cached `Intl.NumberFormat`, tiered `Cache-Control` headers, scoped landing CSS, and updated v3.8+ template previews.
- Remove unused loading lab prototypes and unreferenced `i18next` dependencies.

### Fixed

- Calibrate WCAG AA/SC 1.4.11 contrast across syntax highlighting (`CodeHighlighted`), `LoginBadge` headers, dark-mode semantic danger ink (`text-basalt-danger`), form control borders, dark `Meter`/`Progress` fills, and `AccentProvider` dark-mode derivation (`[data-mode="dark"]` support and managed `<style>` injection).
- Fix `ChartFrame` `display: contents` stripping `<figure>` semantics, single-`<h1>` `AppHeader` (`titleAs`), ARIA 1.2 roles, Label-in-Name mismatches, `prefers-reduced-motion` on Toast/Slider/Fab, and `forced-colors` visibility on `.basalt-shimmer-label` and command menus.
- Fix mobile `Breadcrumbs` overflow truncation, `DashboardPage` chart SVG overflow, `SidebarResize` touch/blur cleanup, overlay viewport clamping, `Dock` `h-dvh`, `theme-color` sync, and `ThemeStudio` CSS export selectors.
- Dogfood Basalt form primitives (`Field`, `SensitiveInput`, `UploadQueue`) on `/forms`, wire interactive `/tables` and `/dashboard` actions, and clean up `AppSidebar` navigation and `CommandPalette`.

## [3.8.0] - 2026-12-24

### Added

- Refine basalt micro-craft across all tiers
- Unify nested concentric corner radii
- Align capsule optical padding and spacing
- Unify continuous corners across basalt

### Changed

- Add orthogonal basalt craft skills
- Update bun.lock for es-toolkit 1.53.1
- Bump vulnerable dependencies for G2 gate
- Bump base-ci to v2026.29

## [3.7.1] - 2026-12-21

### Changed

- Switch Vite React plugin from `@vitejs/plugin-react-swc` to `@vitejs/plugin-react` `6.3.1` (Oxc) across root, `packages/basalt`, and Vite consumer fixtures.
- Routine dependency updates (`vite` 8.4.4, `@cloudflare/vite-plugin` 2.2.0, `cf` 1.2.0, `typescript` 7.1.2, `playwright` 1.66.1, `jsdom` 31.3.0, `lucide-react` 1.94.0, `react-router` 8.5.5, `@types/react` 19.3.4, `i18next-browser-languagedetector` 8.3.2, `@radix-ui/*` packages, and Next.js fixture 16.5.3).

## [3.7.0] - 2026-12-20

### Added

- Extract standard sidebar controls: `SidebarAction`, `SidebarSwitcher`, `SidebarGroupAction`, `SidebarSubList`, and `SidebarCard`.
- Add `SidebarProvider` `storageKey` and `railCollapsed`, `SidebarDrawer` `showCloseButton` (default `false`), `SidebarSearch` `registerShortcut`, `SidebarPartition` `count`/`action`, `SidebarGroup` controlled open/static/count/chevron options, structured `SidebarItem` (`actions`, `dot`, `loading`, `external`, `shortcut`, auto-collapse), `SidebarIconItem` `dot`, and `SidebarUser` `subtitle`/`signOutDisabled`/`menu`.

### Changed

- **Migration note (`<3.7`):** `SidebarDrawer` now defaults to `showCloseButton={false}`; add `<SidebarToggle mode="dismiss" />` (e.g. `larky`, `roso`) or opt in with `showCloseButton`.
- Remove `SidebarSwitcher.asChild` (compose via outer `<DropdownMenuTrigger asChild>`) and `SidebarItem` `variant="primary"` (use `SidebarAction`).
- Move `SidebarGroup`/`SidebarPartition` count badge beside the label text.
- Refresh `packages/basalt/ai/COMPATIBILITY.md` baseline counts (99 entrypoints / 553 symbols; 109 modules / 743 symbols / 82 catalog entries).

### Fixed

- Harden sidebar public API unions, branch-specific `ref` forwarding/merging, `SidebarAction` zero-cast narrowing, `SidebarCard` overload contextual typing, `SidebarSearch` shortcut visibility/modal isolation, `SidebarItem` accessible names/`aria-busy`/focus stability, `SidebarUser` empty-menu fallback and Tooltip/DropdownMenu state isolation, standalone `Sidebar` collapse focus stability, `useNavOverflow` observer lifecycle, RTL/reduced-motion/SubList guide line/avatar axis geometry, and showcase navigation smoke checks.

## [3.6.7] - 2026-12-19

### Changed

- Migrate to bun 1.5 and base-ci v2026.28

### Fixed

- Gate coverage from lcov.info

## [3.6.6] - 2026-12-19

### Changed

- Upgrade CI Node.js to 26.15.1 (CVE-2026-143945) and base-ci to v2026.27

## [3.6.5] - 2026-12-18

### Added

- Add login-badge component suite

### Changed

- Refine login-badge layout and proportions

### Fixed

- Use exact sign-in locator in showcase e2e
- Disable cloudflare plugin in vite dev

## [3.6.4] - 2026-12-17

### Changed

- Bump @biomejs/biome 2.6.10 → 2.6.11
- Bump postcss 8.5.34 → 8.5.35
- Bump playwright 1.65.2 → 1.66.0
- Bump lucide-react 1.89.0 → 1.91.0
- Bump i18next 27.2.11 → 27.2.12
- Bump react-router 8.5.3 → 8.5.4
- Bump cf 1.0.0 → 1.1.0
- Bump @types/node 26.6.11 → 26.6.12
- Bump @cloudflare/vite-plugin 2.0.0 → 2.0.3
- Regenerate landing html
- Bump @radix-ui/react-tooltip 1.4.1 → 1.4.4
- Bump @radix-ui/react-toggle-group
- Bump @radix-ui/react-toggle 1.2.1 → 1.2.4
- Bump @radix-ui/react-tabs 1.2.1 → 1.2.4
- Bump @radix-ui/react-switch 1.4.1 → 1.4.4
- Bump @radix-ui/react-slider 1.6.1 → 1.6.4
- Bump @radix-ui/react-separator 1.2.0 → 1.2.3
- Bump @radix-ui/react-select 2.4.1 → 2.4.4
- Bump @radix-ui/react-radio-group
- Bump @radix-ui/react-progress 1.2.1 → 1.2.4
- Bump @radix-ui/react-popover 1.3.1 → 1.3.4
- Bump @radix-ui/react-label 2.1.17 → 2.1.20
- Bump @radix-ui/react-hover-card
- Bump @radix-ui/react-dropdown-menu
- Bump @radix-ui/react-dialog 1.3.1 → 1.3.4
- Bump @radix-ui/react-context-menu
- Bump @radix-ui/react-collapsible
- Bump @radix-ui/react-checkbox 1.4.1 → 1.4.4
- Bump @radix-ui/react-avatar 1.3.1 → 1.3.4
- Bump @radix-ui/react-alert-dialog
- Bump @radix-ui/react-accordion 1.3.1 → 1.3.4
- Bump @radix-ui/react-scroll-area
- Bump @radix-ui/react-slot 1.5.0 → 1.5.3
- Bump vite 8.4.1 → 8.4.2
- Bump @swc/core 1.16.22 → 1.16.30
- Bump i18next 27.2.10 → 27.2.11
- Bump lucide-react 1.84.0 → 1.89.0
- Migrate from wrangler to cf cli 1.0
- Bump base-ci to v2026.26
- Normalize agents.md to v3
- Bump wrangler 4.169.1 → 4.171.0
- Bump playwright 1.65.1 → 1.65.2
- Bump vite 8.4.0 → 8.4.1
- Bump tailwind-merge 3.7.2 → 3.7.3
- Bump @biomejs/biome 2.6.9 → 2.6.10
- Override ws to 8.23.0 for security
- Bump tailwind-merge 3.7.1 → 3.7.2
- Upgrade next.js fixture and outdated deps

### Fixed

- Block source crawl and fix metadata
- Drop prefer-offline in consumer install
- Opt into Tailwind v4 font-size/leading merge behavior

## [3.6.3] - 2026-11-30

### Changed

- Bump postcss 8.5.33 → 8.5.34
- Bump vite 8.3.8 → 8.4.0
- Bump vitest 5.1.1 → 5.1.2
- Bump @vitest/coverage-v8 5.1.1 → 5.1.2
- Bump react-router 8.5.2 → 8.5.3
- Bump i18next 27.2.2 → 27.2.10
- Bump @types/react 19.3.0 → 19.3.3
- Bump @types/node 26.6.6 → 26.6.11
- Bump @biomejs/biome 2.6.8 → 2.6.9

### Fixed

- Pass --bypass-lock to parallel vite preview servers

## [3.6.2] - 2026-11-30

### Changed

- Remove redundant overview actions from library sidebar group headers
- Unify CI/CD into `pipeline.yml` (D1–D5 delivery, sharded L1/L4/P1 checks, 90/85 L1 coverage thresholds, and `release.ts` polling)

### Fixed

- Standardize overlay modal centering (`CommandPalette`), closed scrim pointer-events, and overlay `Dock`/`Sidebar` elevation
- Overhaul `ContextMenu` surface geometry, radio/checkbox indicators, submenu offsets, and canvas showcase
- Refine `IconPicker` popover grid layout, icon scale, and check icon alignment
- Align `MultiSelect`, `SegmentControl`, `DatePicker`, and inline action rows across form and table demos

## [3.6.1] - 2026-11-25

### Added

- Build per-template workbench and dashboard anatomy strips
- Add local theme override and bidirectional scroll spy to template viewport
- Add semantic anchors, config blocks, and scripted agent workflow
- Enrich manifest with anatomy parts, component links, and customize steps
- Promote document and 404 pages to standalone templates and consolidate settings
- Add agent-readable markdown endpoints, component guides, and discovery docs

### Changed

- Eliminate landing page flash in template preview iframes
- Sync markdown mirror, seo, DESIGN.md, and Playwright showcase gates
- Reorganize sidebar into templates, patterns, foundations, and library

### Fixed

- Center header content and balance vertical header padding
- Fill content island width and widen cramped UI gallery cards

## [3.6.0] - 2026-11-23

### Added

- Add `Spinner`, `Kbd`, `Progress`, `Pagination`, and `Combobox` primitives (`@nocoo/basalt` and granular subpaths)
- Add `@nocoo/basalt/fonts.css` exporting self-hosted `Inter` and `JetBrains Mono` `@font-face` declarations
- Add elevation tokens, edge-lit button variants, 5-tone semantic system (`neutral | info | success | warning | danger`), `ChartFrame` sizes, full `DropdownMenu`/`ContextMenu` subcomponents, and `SidebarGroup` sibling `action` slot
- Add [`docs/08-overhaul-changes.md`](docs/08-overhaul-changes.md) covering Phases 0–4 changes and downstream migration
- Add compact dismissible `Badge` (`onDismiss` / `dismissLabel`), hash-based edge `Content-Security-Policy`, `Permissions-Policy`, `COOP`/`CORP` headers, `color-scheme`/`text-scale` document metadata, catalog `<search>` filter landmark, and progressive `::details-content` landing transitions

### Changed

- Rebuild light/dark L0–L3 matte surface ladder, neutral hover and smoked selection states, blur-free scrims, unified icon stroke, and zero tracking on `sm`/`md` text
- Normalize `"default"`/`"base"` control sizes to `"md"`, unify `tone` props on `Badge`/`Banner`/`toast`, upgrade `Grid`, `Chart`, `LayerCard`, `Textarea`, `Skeleton`, refs, and uncontrolled APIs
- Streamline showcase catalog to English-only MVVM navigation, remove legacy shadcn CSS alias layer in `src/index.css`, unify component doc right-sticky TOC (`ComponentDocPage`), and polish `CodeBlock` headers, `/ui` gallery demos, and showcase copy

### Fixed

- Isolate `app-main` to prevent `ContentIsland` corner leakage, disable ligatures in code blocks, fix `cn` shadow merges, hover geometry, mobile `AppHeader` breadcrumb overflow, `PageHeader` props, and `TablePager` alignment
- Improve scrollbar contrast (`>= 3:1`) and `prefers-contrast: more` outlines, Safari IME composition guards (`keyCode === 229`), `ClipboardText`/`CodeBlock` live-region and error feedback, `Dialog` `100dvh`/`overscroll-contain`, `Textarea` `resize-y` and progressive `field-sizing: content`, `SensitiveInput` `aria-controls`, auth/login semantics, landing `<body>` preload leak, and balanced `22px` close-button geometry across `Badge`, `FilterChip`, and `MultiSelect`

### Removed

- Remove legacy aliases and redundant subpaths (`InputArea`, `SkeletonLine`, `StatStrip`, `ChartShell`, `ContextMenuPanel`, `Toast`, and `@nocoo/basalt/components/overlay`) plus showcase `i18n` and 5 redundant demo pages

## [3.5.2] - 2026-11-21

### Changed

- Bump react-i18next 17.1.8 → 18.0.3
- Bump i18next 26.7.1 → 27.2.2
- Bump jsdom 30.1.3 → 31.0.1
- Bump @testing-library/jest-dom 7.0.1 → 8.0.0
- Bump wrangler 4.152.0 → 4.165.0
- Bump lucide-react 1.72.0 → 1.77.0
- Bump tailwind-merge 3.7.0 → 3.7.1
- Bump vitest 5.1.0 → 5.1.1
- Bump react-router 8.5.1 → 8.5.2
- Bump i18next-browser-languagedetector 8.3.0 → 8.3.1
- Bump @vitest/coverage-v8 5.1.0 → 5.1.1
- Bump recharts 3.10.1 → 3.11.0
- Bump @biomejs/biome 2.6.7 → 2.6.8
- Bump postcss 8.5.32 → 8.5.33
- Bump playwright 1.64.1 → 1.65.1
- Bump base-ci to v2026.16
- Normalize AGENTS.md to system1 v2 standard
- Close 05 plan on 3.5.1 rollout without 4.0 phase
- Align eagle release tag v0.15.1 in 05-plan-4-0.md
- Mark P3.5 and P3.6 complete (31/31 active repos)
- Mark P3.4 batch complete (22/31 active repos)
- Record SidebarNav pt-* checkpoint from ellie PR #998
- Mark P3.3 batch complete and record domain palette checkpoint
- Sync 05-plan-4-0 progress and post-rollout polish checkpoints
- Mark P3.2 Batch 2 completed (12/31 active repos on basalt 3.5.1)
- Preserve custom sidebar domain features during template alignment
- Refine 5-repo batch rollout plan with 3.5.1 lessons
- Sync fleet basalt version ledger through 3.5.1 (P2 + P3.1)

## [3.5.1] - 2026-11-17

### Changed

- Align LayerCard and sidebar token expectations

### Fixed

- Add LayerCard asChild, tile shadow, and collapsed sidebar hiding
- Refresh stale showcase assertions

### Removed

- Remove stale combobox showcase

## [3.5.0] - 2026-11-17

### Added

- Redesign static, loading, and 404 pages
- Add edge-lit rim and shadow to island cards
- Add template governance and dev harness
- Upgrade palette to interactive theme studio
- Add matte micro-scene wall and surface proof
- Add standalone templates gallery and viewer
- Refine sidebar row rhythm and typography
- Neutralize light mode matte surfaces
- Add dedicated Typeface specification and showcase page in Library
- Standardize 7-tier type scale with 13px compact data and control roles
- Redesign Meter with matte capsule bar, semantic tones, and precision segments
- Adopt island container queries and refine container ergonomics
- Refine light surface contrast, optical type scale, and self-hosted fonts
- Export radix primitives under primitives subpath
- Add icons subpath and inline chrome svgs

### Changed

- Simplify static, loading, and 404 pages
- Soften island card rim and shadow by 30%
- Document catalog and dev harness roles
- Refresh landing 4.0 highlights, format usage snippets, and record polish phase
- Align dashboard and showcase pages to container grid and basalt tokens
- Update integration guide and recipes for 4.0
- Prune unused controls and site brand mark
- Replace bespoke charts with chart frame
- Structure 4.0 plan into tracked phases
- Add basalt 4.0 slimming and fleet plan

### Fixed

- Align catalog category card header layout
- Preserve explicit default preset in url
- Refine studio url and drawer focus return
- Resolve template and studio review findings
- Align nested surface slots and restore light surface polarity
- Address pre-release polish review findings
- Skip accessibility prop forwarding for fragments
- Address phase 1 code review findings

### Removed

- Remove agent chat widgets and markdown deps

## [3.4.2] - 2026-11-16

### Added

- Make legend optional and hidden by default
- Adopt two-layer matte shell with 4px outer frame
- Clean input focus ring and add scoped search layout slots

### Changed

- Align design contract and surface assertions for CommandPalette and SegmentControl
- Bypass React re-renders and use GPU translate3d on hover

### Fixed

- Tighten outer inset to 4px around header and list
- Override sm dialog card padding and tighten row spacing

## [3.4.1] - 2026-11-15

### Fixed

- Blend mobile Safari top and bottom chrome into dark scene

## [3.4.0] - 2026-11-15

### Added

- Redesign the homepage as a dark-only scene

## [3.3.6] - 2026-11-14

### Fixed

- Eliminate mobile drawer white bar and enforce release package build (#647)

## [3.3.5] - 2026-11-14

### Changed

- Bump vite 8.3.5 → 8.3.8
- Bump @swc/core 1.16.21 → 1.16.22
- Bump vitest 5.0.5 → 5.1.0
- Bump tailwindcss 4.3.3 → 4.3.5
- Bump @vitest/coverage-v8 5.0.5 → 5.1.0
- Bump @tailwindcss/vite 4.3.3 → 4.3.5
- Bump @biomejs/biome 2.6.3 → 2.6.7
- Bump lucide-react 1.61.0 → 1.72.0
- Bump marked 18.1.1 → 18.2.0

### Fixed

- Format changelog section for biome markdown rules
- Write install fingerprint during release
- Drop w-basalt-80 on SidebarDrawer to prevent right white bar (#646)
- Drop w-basalt-80 on SidebarDrawer to prevent right white bar

## [3.3.4] - 2026-11-13

### Fixed

- `SidebarUser` pins the email line to `--basalt-leading-inline` (16px) so the footer text block matches the 36px avatar and the avatar no longer shifts about 1px vertically between expanded and collapsed sidebar states.

## [3.3.3] - 2026-11-12

### Fixed

- `SidebarDrawer` merges `p-0 sm:p-0` on `SheetContent` so utilities-layer sheet padding (`p-basalt-card` / `sm:p-basalt-card-lg`, ~16px / ~24px) no longer overrides the components-layer drawer rule; the 260px sidebar stays flush at every breakpoint.

## [3.3.2] - 2026-11-11

### Added

- `SidebarDrawer` hosts mobile navigation in a left `Sheet` at `--basalt-size-sidebar-width` with sr-only title/description, a forced-expanded `SidebarProvider`, `returnFocusRef`, and `id` passthrough for `aria-controls`.

### Fixed

- Hide `SidebarBrand` product name and version badge on the collapsed rail (still visible when expanded or peeking).

## [3.3.1] - 2026-11-11

### Added

- `SidebarUser` gets a standard sign-out control: `onSignOut` (button) or `signOutHref` (link) with `signOutLabel` (default "Sign out") renders a muted LogOut icon button with a top tooltip at the end of the expanded row; the collapsed rail stays avatar-only.

## [3.3.0] - 2026-11-11

### Added

- Add a `dismiss` mode to `SidebarToggle` for closing a drawer that hosts the sidebar; it renders no tooltip, so the first Escape closes an auto-focused drawer.
- `SidebarUser` now collapses with the rail: inside a collapsed `SidebarProvider` it renders only the avatar with a right-side tooltip (new `tooltip` prop, default `name`) and hides email and action, so apps no longer hand-write the collapsed avatar tooltip.
- Add `HeaderAction` to `@nocoo/basalt/components/app-header`: the standard top-right icon button or link, with `label` as accessible name and bottom tooltip, a 34px ghost box, an 18px muted glyph and a forwarded ref.
- Add `GitHubLink`, `HexlyLink` and `ProjectLinks` to `@nocoo/basalt/components/app-header`: the GitHub repository and hexly.ai project links as `HeaderAction` links with built-in glyphs, so apps stop copying the svg and link markup.
- `Breadcrumbs` accepts `aria-label` and `AppHeader` accepts `breadcrumbsLabel` to localize the breadcrumb landmark name (default "Breadcrumb").
- Add `AppHeaderMenuButton` to `@nocoo/basalt/components/app-header`: the mobile `AppHeader.leading` navigation button (`HeaderAction` with the `Menu` glyph, default label "Open navigation", forwarded ref, usable as `SheetTrigger asChild`), paired with `SidebarToggle mode="dismiss"`.

### Changed

- `ThemeToggle` is now a `HeaderAction`: it shows a bottom tooltip naming the next theme, `aria-label` is optional (defaults to that name), and new `labels` (`light`/`dark`/`system`) and `tooltip` props localize or hide it. Its glyph is muted and 18px like the other header actions.

## [3.2.6] - 2026-11-10

### Changed

- Follow the 24px logo and collapsed toggle row geometry
- Align Node baseline with 26 LTS across handbook and READMEs
- Pin Node 26.12.1 in package-gates and release deploy

### Fixed

- Keep the version badge beside the brand name
- Stop stale hover from opening the collapsed search tooltip
- Size the collapsed toggle like a rail row
- Render brand version as a badge
- Enlarge brand logo to 24px on the rail axis

## [3.2.5] - 2026-11-10

### Fixed

- Keep the sidebar footer avatar and search/navigation icons at a constant position during collapse and expand transitions.
- Give SidebarSearch an accessible collapsed icon form with a tooltip while preserving one consumer instance across sidebar states.

## [3.2.4] - 2026-11-10

Includes the prepared but unpublished 3.2.2 and 3.2.3 notes.

### Added

- Add SidebarBrand and SidebarToggle, compact icon buttons, and linkable sidebar items.
- Refine the landing page, dashboard and template gallery.

### Changed

- Align sidebar content to a 24px column and keep the brand mark stationary during collapse.
- Harden the pre-commit coverage gate and add repeatable self-tests.
- Bump @swc/core (#616)
- Bump @types/node (#613)
- Bump react-router (#612)
- Bump postcss (#609)
- Bump i18next-browser-languagedetector (#606)
- Bump i18next (#605)
- Override undici for security (#602)
- Bump i18next-browser-languagedetector (#601)
- Bump react-i18next (#600)
- Bump @swc/core (#599)
- Bump vite (#596)
- Bump @biomejs/biome (#595)
- Bump lucide-react (#594)
- Bump wrangler (#593)
- Bump react-router (#592)
- Bump i18next (#591)

### Fixed

- Freeze November 2026 clock in DatePicker keyboard focus tests.
- Return HTTP 404 for unknown paths and improve landing-page accessibility and loading.

## [3.2.1] - 2026-10-21

### Fixed

- Unify focus and container boundaries
- Keep temporary installation mirrors out of version-only release lockfiles.
- Allow the complete package and dual-browser release gates to finish within a bounded CI deadline.

## [3.2.0] - 2026-10-20

Includes the 3.1.1 notes; 3.1.1 was never published to npm.

### Added

- Enforce island surface hierarchy, four-tier typography, and refined hover and dialog tokens

### Changed

- Bump postcss (#589)
- Bump react-i18next (#587)
- Bump jsdom (#586)
- Bump vitest (#585,#588)
- Bump react and react-dom (#583,#584)
- Bump playwright (#582)
- Bump i18next (#581)
- Bump wrangler (#579)
- Bump lucide-react (#578)
- Refresh catalog and workspace dependencies with synchronized lockfile metadata.

## [3.1.0] - 2026-10-14

Includes the 3.0.1 notes; 3.0.1 was never published to npm.

### Added

- Add logical table text alignment, a shared sortable header, and an explicit attached-edge mode for DataTable.

### Changed

- Standardize semantic spacing across page sections, cards, forms, sidebars, and overlay footers without enlarging compact controls.
- Align table headers, cells, actions, and framed-table edges through shared spacing tokens in both Tailwind and standalone CSS.
- Incorporate the dependency refresh and shared CI upgrade, retaining the full consumer verification budget.
- Refresh catalog, Radix primitives, and publishable package dependencies with synchronized lockfile metadata.

### Fixed

- Keep sidebar hover entry and exit at the pointer target instead of animating from the active page or stale focus.
- Restore table caption insets and preserve logical edge ownership in RTL, nested tables, and row-span layouts.
- Let enlarged dialog titles wrap without pushing the close action outside the panel.
- Verify the visible homepage footer version after deployment.

## [3.0.0] - 2026-10-09

### Breaking Changes

- Replace Loader's SVG root with a span-based eight-cell grid. Migrate SVG-only props and refs; use `showLabel={false} showElapsed={false}` for icon-only slots.
- Standardize intrinsic component geometry, typography and container ownership. Controls retain compact spacing; cards and layouts use 12/16/24/32px role-based tokens. Update custom DOM selectors and visual snapshots, including 34px action rows and 46px banners.
- IconPicker's accessible name now includes its selected value. Update exact-name queries and keep Field validation and descriptions on the trigger.

### Changed

- Unify catalog page composition, card headers, navigation hierarchy and selected surfaces while preserving the visitor-badge login layout as a deliberate exception.
- Refine banner insets, profile actions and compound button spacing; give the central sign-in provider action an outline.
- Refresh catalog, package and external-consumer dependencies with synchronized lockfile metadata.

### Fixed

- Keep keyboard focus through approval questions, custom answers, mobile detail navigation and WebKit drawer dismissal.
- Wrap long recommendation actions at enlarged text sizes and show contrasting focus rings on selected pickers.
- Pair solid badge colors with readable theme-specific foregrounds.
- Scope standalone login recipe resets, verify rendered viewport geometry across browsers, and align external consumer assertions with current component contracts.

### Added

- Expand agent and healthcare showcase compositions, responsive application recipes, and installed-package browser acceptance coverage.

## [2.2.0] - 2026-10-02

### Added

- Add responsive and document AppShell layouts with coordinated main, island, sidebar and safe-area ownership; keep bounded workspace mode as the default.
- Add mobile edge-to-edge ContentIsland and compact sticky AppHeader with safe notch painting and touch-sized action slots.
- Add full-page reader, list/detail and form examples, a copyable installed-package recipe, and Chromium/WebKit layout regression gates.
- Add fullscreen loading motion studies and an HD logo pulse preview.

### Fixed

- Preserve the pointer opener when WebKit focuses a list region, restoring focus after mobile detail navigation.
- Generate Next fixture types on demand, canonicalize native pre-commit cache roots and parse grouped npm pack metadata.
- Keep staged-source coverage/static/security gates and reject skipped or focused test runs.

### Changed

- Refresh development and consumer dependencies; align deployment tooling with the lockfile.
- Move the repository handbook to AGENTS.md and remove unused FAQ mock data.

## [2.1.8] - 2026-09-17

### Fixed

- Keep the hand cursor across the entire button, including rounded corners, with compact 12px tooltips.
- Preserve toggle selection colors and sliding indicators when composed with tooltips.
- Restore clean-checkout site builds and align the release workflow with the installed Wrangler version.

### Added

- Link the homepage and dashboard header to the Basalt project on hexly.ai, with matching tooltips on header actions.

## [2.1.7] - 2026-09-10

Includes the 2.1.3, 2.1.4, 2.1.5 and 2.1.6 notes; those versions were never published to npm.

### Added

- Self-hosted Open Graph, Twitter, JSON-LD, sitemap, robots and `llms.txt` so search and AI crawlers can read the catalog without JavaScript.
- Preview responses send `X-Robots-Tag: noindex`; production stays indexable and advertises `/llms.txt`.
- Crawler-visible landing page at `/` with H1, skip link, catalog/npm/GitHub/hexly/Play/Journal links, and prerendered HTML for `/ui` and each catalog slug.
- Edge worker: HTTP and www 301 to the HTTPS apex, HSTS, nosniff, frame and referrer headers.
- Uncached `/api/live` response reports the deployed version from the root package manifest.

### Changed

- Simplify component library internals
- Align lucide-react with root
- Sync mobile motion guidance
- Upgrade lucide-react to 1.43.0
- Add mobile corner-tower tilt as an opt-in: request motion permission only after an explicit click on Enable tilt, so ordinary touches never open a permission prompt; touch dragging and vertical page scrolling are preserved. (Unpublished 2.1.5 briefly enabled tilt by default with a permission request on first touch; 2.1.6 reverted that before 2.1.7.)
- Rebuilt the landing page with shared prerendered content, theme-aware dashboard previews, template links, installation guidance, and accessible FAQs.
- Pair daylight and twilight landscapes from the same 2880px master composition beneath a floating glass header; retain responsive 3200px dashboard captures.
- Simplify the landing header to an icon-only GitHub link and a light/dark switch that initially follows the system and remembers explicit choices.
- Spotlight the original corner-tower mark against elevated Forbidden City scenes, with pastel ambient light, pausable motion, and reduced-motion support.
- Carry the landing scenery into library and dashboard headings with an edge-to-edge landscape that fades into the content surface; keep the original logo in navigation.
- Add smooth landing anchor navigation and a keyboard-accessible return-to-top link; credit the site as part of the hexly.ai family.
- Keep titles, descriptions, canonical URLs, Open Graph, Twitter cards, and structured data consistent across direct loads and client navigation. Prerender summaries for every sitemap showcase route.
- Social metadata no longer loads from the Hexly share API; Open Graph now self-hosts on https://basaltui.com.
- Social card places the `basalt.` wordmark beside the corner tower on the pale engineering field.

### Fixed

- Show landing header links on mobile
- Refine tower card and mobile motion
- Remove the brand card's lower-edge seams by painting the backdrop as one layer, clipping it once, and removing the adjacent divider and card outline.
- Keep the palace backdrop and animated tower layers inside the brand card's rounded boundary on mobile browsers.
- Deploy with Wrangler 4 so static pages honor Worker-first routing, including www redirects and security headers. Verify production redirects, the live version, and prerendered HTML after every deployment.
- Remove the global 720px crawler styles that constrained the landing page, dashboard, and component library; restore document scrolling for standalone pages.
- Separate landing and dashboard navigation, and retain the full available dashboard width when entering the catalog or collapsing the sidebar.
- Keep screen-reader labels inside the dashboard scroll boundary, and serve prerendered HTML at the same extensionless URLs used by the sitemap and canonical tags.
- Initialize the mobile layout at the current viewport width so dashboards do not briefly reserve desktop sidebar space on first render.
- Contain positioned component previews within their cards and wrap source filenames to prevent horizontal overflow in the catalog.
- Install locked dependencies before regenerating and staging release artifacts so prerendered content matches clean CI builds and version information stays synchronized.

### Removed

- [CO][20260910-0204] Remove unused previewRobotTag and serviceDocLink

## [2.1.2] - 2026-09-08

Includes the 2.1.1 notes; 2.1.1 was never published to npm.

### Added

- Load Open Graph and Twitter card metadata from the Hexly share API.
- Library showcase pages for loading skeletons (`/loading-states`), motion (`/animation`) and dense tables (`/tables`).

### Changed

- Replace the obsidian corner-tower mark with the Hanbaiyu marble and candy-color presentation; navigation, favicons and the embedded library mark stay transparent, while README and social images keep the pale engineering field.

### Fixed

- Solid color Badge variants keep white label text in both themes, including Home Ready status chips.
- Relax consumer contrast for solid color badges so white labels can sit on candy fills.
- Keep the sidebar logo on a shared left edge while the rail width animates.
- Align the collapsed sidebar search control with the icon rail size, centering and spacing.
- Stop nested full-viewport sidebar columns from leaking wheel scroll into the document and opening blank space below the shell.

## [2.1.0] - 2026-09-07

### Added

- Source-backed package registry, installed source recovery, compilable documentation and AppFrame / Login / Resources recipes.
- Complex loading dashboard, resource-list and detail compositions; interactive device and subscription tables with formatted cells, inline charts and BatteryMeter.
- MultiSelect, FilterBar/FilterChip, FileDropzone and UploadQueue/UploadItem.
- InlineEditable, EditableNavItem/FolderNavItem, IconPicker, TagBadge/TagColorPicker and ResponsiveMasterDetail.
- Dynamic typed chart series, accessible summaries/data alternatives, tooltip compositions and HeatmapMatrix.
- Palette editor with twelve light/dark custom pairs, localStorage persistence, cross-tab sync, validation and restoration.
- CI package/consumer/showcase gates, failure propagation checks and release validation tied to the exact commit.

### Changed

- Replace the 24-color control palette with twelve candy colors inspired by classic Apple iMac and iPhone 5C finishes; raw swatches and contrast-safe primary tokens are distinct.
- Charts now use a fixed five-color cycle. Blue, pink, green and yellow match the classic control swatches exactly; the existing gray is retained, and chart marks use solid colors without contrasting outlines or shadows. `CHART_COLORS.length` changes from 24 to 5; use `getChartColor(index)` or modulo indexing. Old `chart` keys and numbered CSS tokens remain aliases. [Migration details](https://github.com/nocoo/basalt/blob/v2.1.0/packages/basalt/ai/COMPATIBILITY.md#6-unreleased-migration-notes-p1p10) list stored-ID mappings and runtime-value changes.
- Add optional `AccentProvider.paletteOverrides`; consumer applications own persistence.
- Set the production URL and GitHub homepage to https://basaltui.com. Browser preferences on the previous origin do not migrate automatically.
- Adopt the corner-tower brand across navigation, login, loading marks, browser icons and social previews; the package embeds its mark without requiring a public asset path.
- Restore the browser title to `basalt.`.
- Complete example forms, settings, data filtering and chat workflows, including failure/retry and responsive navigation.
- Update Playwright, Lucide, SWC, Node types and consumer fixtures, including Next.js 16.3.4 and React Table 9.2.4.

### Fixed

- Native forms/reset and forwarded refs, portal clipping/forceMount/asChild, keyboard/focus restoration, Dock semantics and Slider contracts.
- Standalone CSS scope and class extraction, semantic contrast and reduced-motion behavior.
- Named Teal and Purple badges use the candy control swatches with readable text in both themes.
- Mobile documentation overflow/duplicate IDs, example chart sizing and Network SVG geometry.
- SectionRule wraps wide action groups on narrow screens, including the Health dashboard date controls.
- Gauge remainder uses a neutral theme track and the shared static animation setting.
- Generated API text retains generic context, readonly types and correct function/constructor union parentheses.
- Selection indicator default callbacks remain stable after Next.js production minification.
- Release automation synchronizes the lockfile and promotes curated Unreleased notes into the versioned changelog and GitHub release.
- Catalog tests reuse isolated copies of read-only registry results and scope DOM queries; full repository scans have explicit bounded timeouts on CI.

## [2.0.3] - 2026-09-04

### Added

- Demo overlay dock on chat page
- Normalize fab and dock catalog
- Add overlay mode to dock
- Add chat layout page
- Catalog chat family
- Add chat bubble composer header inbox
- Add fab and dock components
- Add capital unit editor dialog
- Add money-flow dialog demos
- Add mountain mark favicon
- Add library dialogs demo page
- Move controls into library nav
- Restack sidebar system pages
- Remove library placeholder docs

### Fixed

- Honor visibility overrides in dock trap
- Skip css-hidden dock trap ancestors
- Skip hidden nodes in dock trap
- Honor nested dialogs in dock trap
- Narrow overlay dock focus trap
- Keep overlay dock closed by default
- Copy inbox onSelect in catalog
- Trap overlay dock keyboard
- Ship chat utilities in standalone css
- Tighten chat kit public contracts
- Reset composer height and stop control
- Restore focus when dock toggles
- Pad chat composer bottom
- Tighten dialog panel padding
- Add interaction showcase chrome
- Add palette page chrome

## [2.0.2] - 2026-09-03

Includes the 2.0.1 notes; 2.0.1 was never published to npm.

### Added

- Add section-rule page chrome
- Enrich chart catalog mock data
- Teach nested surfaces on layout
- Restyle data page nested surfaces
- Add description list component
- Nest layercard surfaces with well
- Add nested surface css engine
- Add automated release script
- Read app version from package.json
- Share theme palette with header picker

### Changed

- Spell out mvp chrome setup
- Document page chrome in integration
- Reuse page chrome sitewide
- Document nested surface recipe
- Amend luminance contract for l3 wells
- Add changelog and npm ignore-scripts
- Stop hardcoding version in 01
- Stop pointing release at unverified tags
- Sync 01 version with package.json
- Add claude agent handbook
- Add Retrospective.md for accident routing
- Rename chrome guide to integration
- Add app chrome guide for agents

### Fixed

- Collapse catalog index filters
- Flatten content page headers
- Wrap description list values
- Paint settings controls from surface
- Parse empty jsx attrs in standalone css
- Paint alert dialog as surface root
- Paint tables and controls from surface
- Date changelog entries in local timezone
- Stop ci catalog test timeouts

## [2.0.0] - 2026-09-03

First stable 2.0. Includes the 2.0.0-rc.2 and 2.0.0-rc.3 notes; those prereleases were never published to npm.

### Added

- Publishable `@nocoo/basalt` package with granular ESM exports, Tailwind v4
  and standalone CSS, and consumer tarball gates.
- Shared `ChartLegend` below cartesian and donut plots (`showLegend`) and a
  custom chart tooltip (swatch, muted label, tabular value, popover chrome).
- Accent swatches (`AccentProvider`) that restyle `--basalt-primary`,
  `--basalt-ring`, and `--basalt-chart-1`, with a showcase header picker
  persisted to `localStorage`.

### Changed

- Showcase login is the badge card only; `/badge-login` is gone.
- LoadingScreen is a small mark and shimmer bar.
- Chart cards are one L2 surface; `/components` no longer nests those cards
  in a second section card.
- Cartesian charts use compact plot margins and quieter tooltips.
- Demo pages consume library Table, Button, Link, SensitiveInput, and
  InputArea instead of leftover local copies.

### Fixed

- Money and percent examples use integer series, named labels, and formatted
  tooltip/axis values instead of raw `y` keys.
- Legend markers follow the lead `color` prop and stay inside chart height.
- Heatmap and bar/line metric cards no longer wrap plots in a second border;
  HeatmapCard no longer draws a second card inside the page surface.

## [2.0.0-rc.1] - 2026-09-02

### Added

- First publishable `@nocoo/basalt` package: ESM granular exports, Tailwind v4
  and standalone CSS, consumer tarball gates.
- Form, selection, overlay, navigation, and data/content MVPs (Table,
  DataTable, Pagination, TOC, Code, Flow, Grid) with generated catalog API
  and source-backed examples.

### Changed

- Site and package versions now share root `package.json` as the source of
  truth. Sidebar badge and `/api/live` read that value.

## Pre-npm history

The 1.x releases below predate the `@nocoo/basalt` package. The repository
root was a private catalog app (`"private": true`) and nothing was published
to npm for these versions; they are kept for history only.

### [1.3.5] - 2026-07-29

#### Fixed

- **Security**: Release the `postcss` root override (`8.5.22`) that
  closes GHSA-r28c-9q8g-f849 (high, path traversal in source-map
  auto-loading). `vitest@4.1.10` was pulling `vite@8.1.3` →
  `postcss@8.5.16` alongside the direct `postcss@8.5.22`; the override
  consolidates every resolution to `8.5.22`. Direct `postcss` pin and
  `vite` (already on `postcss@8.5.19`) unchanged. Closes basalt#291.

### [1.3.4] - 2026-07-21

#### Changed

- **Dependencies**:
  - `@testing-library/jest-dom` ^6.9.1 → 7.0.0 (MAJOR). v7 requires
    `@testing-library/dom` as an explicit peer dependency and lifts the
    minimum Node.js version to 22 — both satisfied here (dom@10.4.1 was
    already resolved transitively via `@testing-library/react`; now
    pinned explicitly, Node 26 in use). No API/matcher removals.
  - `recharts` 3.9.2 → 3.10.0 (minor). Legend gains additive
    `position`/`offset` props; existing `align`/`verticalAlign` usage in
    `PieChartWidget` continues to work unchanged.
    Closes basalt#254, #255.

### [1.3.3] - 2026-07-20

#### Changed

- **Dependencies (patch/minor bumps)**:
  - `postcss` 8.5.19 → 8.5.20
  - `@radix-ui/react-accordion` 1.2.16 → 1.2.17
  - `@radix-ui/react-alert-dialog` 1.1.19 → 1.1.20
  - `@radix-ui/react-avatar` 1.2.2 → 1.2.3
  - `@radix-ui/react-checkbox` 1.3.7 → 1.3.8
  - `@radix-ui/react-collapsible` 1.1.16 → 1.1.17
  - `@radix-ui/react-context-menu` 2.3.3 → 2.3.4
  - `@radix-ui/react-dialog` 1.1.19 → 1.1.20
  - `@radix-ui/react-dropdown-menu` 2.1.20 → 2.1.21
  - `@radix-ui/react-hover-card` 1.1.19 → 1.1.20
  - `@radix-ui/react-label` 2.1.11 → 2.1.12
  - `@radix-ui/react-menubar` 1.1.20 → 1.1.21
  - `@radix-ui/react-navigation-menu` 1.2.18 → 1.2.19
  - `@radix-ui/react-popover` 1.1.19 → 1.1.20
  - `@radix-ui/react-progress` 1.1.12 → 1.1.13
  - `@radix-ui/react-radio-group` 1.4.3 → 1.4.4
  - `@radix-ui/react-select` 2.3.3 → 2.3.4
  - `@radix-ui/react-separator` 1.1.11 → 1.1.12
  - `@radix-ui/react-slider` 1.4.3 → 1.4.4
  - `@radix-ui/react-switch` 1.3.3 → 1.3.4
  - `@radix-ui/react-tabs` 1.1.17 → 1.1.18
  - `@radix-ui/react-toast` 1.2.19 → 1.2.20
  - `@radix-ui/react-toggle` 1.1.14 → 1.1.15
  - `@radix-ui/react-toggle-group` 1.1.15 → 1.1.16
  - `@radix-ui/react-tooltip` 1.2.12 → 1.2.13
    Closes basalt#228, #229, #230, #231, #232, #233, #234, #235, #236, #237, #238, #239, #240, #241, #242, #243, #244, #245, #246, #247, #248, #249, #250, #251, #252.

### [1.3.2] - 2026-07-18

#### Changed

- **Dependencies (minor bump)**:
  - `lucide-react` 1.24.0 → 1.25.0
    Closes basalt#226.

### [1.3.1] - 2026-07-17

#### Changed

- **Dependencies (patch/minor bumps)**:
  - `@biomejs/biome` 2.5.3 → 2.5.4
  - `@tailwindcss/vite` 4.3.2 → 4.3.3
  - `tailwindcss` 4.3.2 → 4.3.3
  - `vite` 8.1.4 → 8.1.5
    Closes basalt#221, #222, #223, #224.

### [1.3.0] - 2026-07-16

#### Fixed

- **Mobile drawer regression**: the route-change effect in `DashboardLayout`
  had an empty dependency array left over from a stale `eslint-disable`
  comment; the drawer no longer closed after navigating from within it.
  Restored `[location.pathname]` deps with a `biome-ignore` annotation.
- **Broken typecheck script**: `typecheck` used to run `tsc --noEmit`
  against the solution-style root `tsconfig.json` (`files: []`), which
  silently type-checked nothing. Now runs both `tsconfig.app.json` and
  `tsconfig.node.json` explicitly — future TS errors actually get caught.

#### Removed

- All six remaining `eslint-disable` comments across `src/`
  (`react-hooks/set-state-in-effect`, `react-refresh/only-export-components`) —
  the migration commit had claimed to remove them but missed these six.
  Biome has no equivalent rules, so the comments were dead weight.

#### Added

- Regression test `src/test/components/DashboardLayout.test.tsx` covering
  the mobile-drawer scroll lock + route-change close flow, so this
  particular regression cannot resurface silently.

#### Changed

- `README.md`: tech-stack table now advertises Vite 8 / TypeScript 7
  (not the pre-migration 7 / 5.9), and the "Run tests" snippet uses
  `bun run test` instead of a bare `vitest run` that assumes vitest is
  on PATH.
- `CLAUDE.md`: release-checklist verification command switched to
  `bun run test`.
- `osv-scanner.toml`: dropped ignored-vuln entries that referenced the
  now-deleted ESLint toolchain.

### [1.2.1] - 2026-07-15

#### Changed

- **Toolchain**: Replaced ESLint (with `typescript-eslint`) by [Biome](https://biomejs.dev) 2.5.3.
  Biome is now the single tool for lint + format + import sorting. `eslint.config.js` is deleted;
  `biome.json` at repo root holds all rules (preset `recommended` plus tightened
  `noUnusedImports`, `noUnusedVariables`, `noNonNullAssertion`, `useConst`, `noDangerouslySetInnerHtml`).
- **TypeScript**: Bumped `typescript` 6.0 → 7.0.2. Dropped `baseUrl` and `ignoreDeprecations: "6.0"`
  from `tsconfig*.json` (paths now stand alone — TS 7 removed `baseUrl`).
- **Husky hooks unchanged**: pre-commit still runs `typecheck && lint && test && gitleaks`;
  pre-push runs `build && test:coverage && lint && osv-scanner`. `lint-staged` now runs
  `biome check --error-on-warnings --no-errors-on-unmatched` over the staged JS/TS/JSON/CSS files.

#### Removed

- `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`,
  `typescript-eslint`, `globals` — full ESLint toolchain and all inline `eslint-disable` comments.

#### Fixed

- Refactor `document.getElementById("root")!` in `src/main.tsx` to a guarded lookup that throws
  a clear error if the mount point is missing (removes `noNonNullAssertion` violation).
- Added `<title>` inside the Google logo SVG in `BadgeLoginPage` for `noSvgWithoutTitle` a11y.
- Every raw `<button>` now carries an explicit `type` attribute (`useButtonType` a11y).
- Applied Biome import ordering and tab-indent formatting across the codebase.

### [1.1.1] - 2026-06-11

#### Changed

- **Dependencies**: Bumped 46 dependencies across patch, minor, and MAJOR upgrades.
  - Radix UI suite: 24 packages bumped to latest patch/minor versions.
  - **MAJOR**: `lucide-react` 0.563 → 1.17 (Github icon extracted to local component, brand icons removed in v1).
  - **MAJOR**: `eslint-plugin-react-hooks` 5.2 → 7.1 (new `set-state-in-effect` rule).
  - **MAJOR**: `eslint` 9 → 10, `@eslint/js` 9 → 10.
  - **MAJOR**: `typescript` 5.9 → 6.0 (added `ignoreDeprecations: "6.0"` migration shim for `baseUrl`).
  - **MAJOR**: `i18next` 25 → 26, `react-i18next` 16 → 17 (configured together).
  - **MAJOR**: `sonner` 1.7 → 2.0, `tailwind-merge` 2.6 → 3.6, `jsdom` 28 → 29, `@types/node` 22 → 25, `globals` 15 → 17.
  - Patch: react/react-dom 19.2.6 → 19.2.7, vite 8.0.10 → 8.0.16, vitest 4.1.6 → 4.1.8, plus other minor/patch bumps.

#### Added

- `src/components/icons/github.tsx` — local Github icon component using `createLucideIcon`, replacing the brand icon removed from lucide-react v1.

### [1.1.0] - 2026-05-01

#### Changed

- Minor version bump to validate CI/CD pipeline.

### [1.0.0] - 2026-02-23

#### Added

- **i18n**: Full internationalization support with English and Chinese translations
- **Language toggle**: Dropdown in header for switching between languages
- **Version badge**: Subtle version indicator in sidebar header
- **Version API**: `/api/live` dev-server endpoint returning app version and status
- **Version management**: Single source of truth from `package.json` via Vite `define`
- **CLAUDE.md**: Project conventions for versioning, releases, and changelog
- **Dashboard components**: 24 reusable visualization cards (trend lines, gauges, heatmaps, charts, etc.)
- **Scenario dashboards**: Wearable health, banking/wealth, and network ops demo pages
- **Interaction showcase**: Toast notifications, dialog patterns, and overlay demos
- **Accessibility**: WCAG 2.1 AA compliance — ARIA labels, landmarks, semantic tables, skip navigation
- **MVVM architecture**: Models, viewmodels, and pages with clean separation of concerns
- **Command palette**: `Cmd+K` search across all pages
- **Theme system**: Light/dark/system toggle with localStorage persistence
- **Color palette**: 24-color chart palette with showcase page
- **Badge login page**: Skeuomorphic ID badge design with Google auth
- **Static page template**: 3-tier luminance layout
- **Loading page**: Orbital ring animation
- **HeatmapCalendar**: GitHub-style contribution calendar component
- **SlotBarChart**: Time-slot bar chart for schedule visualizations
- **Comprehensive test suite**: 116 tests across models, viewmodels, and page smoke tests

#### Changed

- Upgraded to React 19, Vite 7, Tailwind CSS 4, React Router 7, Recharts 3
- Migrated from npm to bun package manager
- Enabled TypeScript strict mode
- Consolidated sidebar navigation from 9 control items to 4
