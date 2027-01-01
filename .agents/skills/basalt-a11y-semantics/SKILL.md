---
name: basalt-a11y-semantics
description: "Maintain Basalt ARIA roles, single-h1 hierarchy, Label-in-Name, forced-colors focus, LinkProvider routing, and logical RTL/reflow hygiene."
---

# Basalt A11y, Semantics & Logical Layout

Upstream maintainer skill for semantic HTML, WAI-ARIA 1.2 compliance, keyboard/forced-colors accessibility, router integration, and RTL/reflow safety in `packages/basalt` and `src/`.

**Orthogonal boundary**: Owns DOM/ARIA roles, heading hierarchy, Label-in-Name, focus/forced-colors visibility, `LinkProvider` delegation, logical directional CSS, and overlay/container reflow boundaries. Does not govern color math (`basalt-contrast-theming`), box radii (`basalt-geometry-craft`), or press/scroll animations (`basalt-tactile-motion`).

## 1. Semantic Roles & Landmark Hierarchy

- **Single `<h1>` per page**: `AppHeader` defaults `titleAs="h1"` for standalone shells; templates and pages with a `PageHeader` pass `titleAs="span"`.
- **Never put `display: contents` on semantic containers**: `ChartFrame` renders `<figure role="group" aria-label={...}>` owning caller `resolvedSize` and `className` directly (`flex min-h-0 min-w-0 flex-col`), with the inner `.basalt-chart` div filling `w-full flex-1 overflow-hidden` so `ResponsiveContainer` never collapses to `0px`.
- **ARIA 1.2 contract**:
  - `Table`/`DataTable` mark selected rows with `data-selected="true"` (styled via `tokens.css`), never `aria-selected` on plain `<table>` `<tr>`.
  - `PageHeader` `<header>` omits `aria-labelledby`; `StatCard` uses `role="group"` (never `role="img"` hiding text); filter bars without `<TabsContent>` use `SegmentControl`, never `Tabs`.
  - `Breadcrumbs` renders `<ol><li>` and collapses middle ancestors on `< 640px` (`min-w-0 truncate` on current item, zero horizontal scrollbar).
  - Overlay `Sidebar` includes `<DialogTitle className="sr-only">` + `aria-describedby={undefined}`; `<aside>` and `SidebarNav` expose overridable `aria-label`; collapsed static `SidebarCard` and collapsed non-menu `SidebarUser` stay keyboard-focusable with `role="group"` + `FOCUS_INSET`.
  - `TablePager` forwards optional `aria-label`; `Autocomplete` names `role="listbox"`; `Dock` backdrop sets `tabIndex={-1}` and `aria-hidden="true"`.

## 2. Label-in-Name, Disclosures & Icons

- **No interactive elements inside `<label>`**: `Label` keeps a bare `<label>` when `tooltip` is absent (preserving `ref` and `peer-disabled:`), and moves the tooltip `<button>` into a sibling flex wrapper when `tooltip` is set. Both `Label` and `SectionRule` hints support click-to-toggle for touch and carry contextual `aria-label`s.
- **Label-in-Name (WCAG 2.5.3)**: `Combobox` and `InlineEditable` include visible values in accessible names (matching `DatePicker`) without letting a placeholder override an external `<Label htmlFor>`.
- **Icons & avatars**: Library icons from `packages/basalt/src/utils/internal-icons.tsx` auto-emit `aria-hidden="true"` when unlabeled; always add explicit `aria-hidden="true"` on raw `lucide-react` icons in `src/` and unwrapped consumer slots (`Combobox` `option.leading`, `Breadcrumbs` `item.icon`). Pass `decorative` on `AvatarInitials` when rendered beside a visible name. Guard `Field` `React.cloneElement` against `React.Fragment`/non-control wrappers.

## 3. Focus, Forced-Colors, Routing & Logical Reflow

- **Focus & `forced-colors: active`**: Every interactive control/link carries `basalt-focus` or `basalt-action` (overlay search headers in `CommandPalette`/`Combobox` are the overlay's sole auto-focused field: no ring, caret is the indicator, and `CommandPalette` routes initial focus to `[cmdk-input]` past leading slot controls). Provide `@media (forced-colors: active)` `2px solid Highlight` fallbacks for `.basalt-focus-swatch`, hover/command active items, and `CanvasText` for `.basalt-shimmer-label`.
- **Router integration**: `LinkButton` delegates to `useLinkComponent()` whenever `href !== undefined` (keeping native `<a>` when `href === undefined`).
- **Logical RTL & mobile reflow**: Use logical utilities (`ps-`/`pe-`/`ms-`/`border-s-`/`end-0`/`text-start`, never `pl-`/`pr-`/`ml-`/`border-l-`/`right-0`/`text-left`). Clamp popovers/hover-cards with `max-w-[calc(100vw-2rem)]` + `collisionPadding={8}`, use `h-dvh` + `max-w-full` on `Dock`, add `overscroll-x-contain` on horizontal `DataTable`/`ScrollArea`, keep `overflow-x: clip` on `[data-basalt-island]` + `overflow-x-clip` on `StatCard` + `min-w-0` on grid chart wrappers, align `AppHeader`/`SidebarHeader` with `min-h-basalt-14`, and enforce `touch-none` + `lostpointercapture`/`blur`/unmount cleanup on `SidebarResize`.

## Verification

1. Run `bun run check && bun run design:check` and `bun test packages/basalt/src/components/`.
2. Check keyboard Tab order, Windows Forced Colors emulation, and `390×844` reflow on `https://basalt.dev.hexly.ai/dashboard`, `/ui/button`, and `/templates/agent-workspace`.
