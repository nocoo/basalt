# Basalt Design Contract

This is the authoritative design contract for the library, catalog and copyable
examples. [INTEGRATION.md](INTEGRATION.md) describes composition and public APIs.
All dimensions below are reference CSS pixels at a 16px root font, not device
pixels or fixed-height limits. Respect browser font preferences and zoom.

## Visual direction

Simple, generous and worldly. Use precise alignment, confident type hierarchy,
matte material and readable proportions rather than scenic dashboard backgrounds,
decorative frames or empty hero heights. Reading pages and task interfaces have
different density; opening the page layout must not enlarge compact controls.

## Ownership and units

- Shared design values belong in `packages/basalt/src/styles/tokens.css` and are
  exposed identically by the Tailwind and standalone entrypoints. Components
  consume tokens; examples must not repair a component through private selectors.
- Use `rem` for lengths, unitless line-height for text, `em`/`lh` for text-relative
  geometry, and percentages, fractions and intrinsic sizing for layout. Do not
  set the root font-size to a pixel value.
- DOM measurements, SVG coordinates, data/chart dimensions, aspect ratios and
  caller-owned viewport constraints are geometry, not spacing. Measured CSS pixel
  coordinates are allowed for overlays; never round them to the spacing scale.
- Model/ViewModel code owns data, state and transitions. Geometry measurement is
  View-only; ViewModels do not import React Views or DOM APIs.

## Spacing

| Step            | Token                                         | Value     | Reference |
| --------------- | --------------------------------------------- | --------- | --------- |
| Extra small     | `--basalt-space-xs`                           | `.125rem` | 2px       |
| Small           | `--basalt-space-sm`                           | `.25rem`  | 4px       |
| Medium          | `--basalt-space-md`                           | `.375rem` | 6px       |
| Large / default | `--basalt-space-lg`, `--basalt-space-default` | `.5rem`   | 8px       |

These four steps belong to control content: labels, icons, fields, actions,
selectable rows, menus and banner content. They are not the maximum spacing for a page
or content surface. Card and layout boundaries use their own four-step roles:

| Step        | Card token               | Layout token               | Value    | Reference |
| ----------- | ------------------------ | -------------------------- | -------- | --------- |
| Small       | `--basalt-space-card-sm` | `--basalt-space-layout-sm` | `.75rem` | 12px      |
| Medium      | `--basalt-space-card`    | `--basalt-space-layout`    | `1rem`   | 16px      |
| Large       | `--basalt-space-card-lg` | `--basalt-space-layout-lg` | `1.5rem` | 24px      |
| Extra large | `--basalt-space-card-xl` | `--basalt-space-layout-xl` | `2rem`   | 32px      |

Card padding defaults to medium. LayerCard headers center horizontal row content
(`items-center`; column-stacked headers pass `flex-col items-start`) and flow
into Body by default: 16px horizontal/top insets, no bottom inset and an 8px
internal gap, without a divider. An undivided structured header is followed by
12px top body inset so the heading and body read as one surface, or by 12px
bottom inset before `LayerCard.Well`. When an undivided ordinary header is
followed by any other direct child (such as attached code, attached tables or
preview stages) or stands alone, it keeps symmetric 16px top/bottom insets; the
Body still owns its 16px outer horizontal and bottom insets. `Header divided`
uses 16px on all sides and a bottom rule, and suppresses a following attached
code block's top border so only a single 1px divider renders. Disclosure headers
(`Header asChild`) keep 16px horizontal / 12px vertical insets and show their
bottom rule only when open. Footer keeps 16px horizontal / 12px vertical insets;
Body/Well use 16px. `padding="sm|md|lg|xl"` selects unstructured
card padding; structured cards keep their slot-owned insets. Compact composite
card panels use the same 16/12px panel aliases. Their internal buttons and rows
keep control spacing; do not stretch action rows to the card scale.

Compact card/panel headers (`CodeBlock` header and
`LayerCard.Header asChild`) share a 44px single-line reference height: a 20px line
box plus 12px vertical panel inset on each side. Header action buttons use
`size="sm"` and `-my-basalt-space-sm` so they never inflate the header bar.
Wrapping and enlarged text may grow the header; do not impose a fixed height.

Layout grids default to medium (16px). ContentIsland owns 16px insets on mobile,
24px on tablets and 24px vertical / 32px horizontal from 1024px. The catalog shell
keeps 8px outside the island on mobile and 12px from 768px; AppHeader uses the
same 8px / 12px horizontal inset to align with that outer island boundary, not its
inner content edge. Ordinary application sections use 24px gaps, including catalog
documentation. SectionRule uses 12px content separation for compact labels and
16px for reading headings. `Grid gap="sm|md|lg|xl"` and semantic utilities such as
`gap-basalt-layout-xl` select these tiers.
There is no universal height for either category.

Dialog and AlertDialog panels use 16px outer insets on mobile and 24px from
640px. Their buttons and fields retain compact control spacing. Sheets and
small floating menus have separate inset contracts.

Form rhythm distinguishes a field from a group: label/control/hint spacing stays
8px, related fields use 16px layout gaps, and separate sections use 24px. A form's
stack owns those gaps; individual Field components do not add outer margins.
DialogFooter, AlertDialogFooter and SheetFooter own 16px separation from content
and keep 8px between actions. Do not add a matching margin at every caller or
enlarge controls to open a form.

Metric cards use the shared `StatCard`, not a hand-built Header/Body split. A single
16px inset owns the title, value, comparison and supporting chart; 12px separates
the heading, metric and content groups, and 4px separates value/supporting text.
Keep the comparison next to the metric in reading order, before the chart. Icons
are small unboxed heading cues, not a second painted surface. `StatCard` titles
use 14px (`text-basalt-base`); primary metric numerals in `StatCard`
and dashboard KPIs use 24px (`text-basalt-3xl`), tabular alignment and natural
wrapping. Compact trend plots use 4rem geometry, not `flex-1` to fill the card;
analytical charts with axes remain separate surfaces.
Show the time window and disclose a nonzero line-chart scale. Bar charts keep
their zero baseline. Metric cards have no internal divider or decorative border.

Action horizontal insets use `--basalt-space-control-x-sm` (10px),
`--basalt-space-control-x` (12px) and `--basalt-space-control-x-lg` (16px).
Vertical padding and icon gaps stay compact; Select uses the shared control gap.
Capsule controls (`Badge`, `TagBadge`, `FilterChip`, `ToggleGroupItem` / `SegmentControl`,
pill `Button` using `rounded-basalt-full`, compact `Sidebar` counts, and landing pills/CTAs)
apply Dynamic Island optical alignment via shared `.basalt-capsule`, `.basalt-capsule-segment`,
`.basalt-capsule-count`, and CSS `:has()` asymmetric edge compensation: text edges reserve
extra breathing room to clear semicircular end-caps (22px inline capsules: 10px text,
`TagBadge size="sm"` 8px / `md` 10px; 30px segments: 12px text; 28/34/40px pill actions:
12/14/18px text), while leading dots (`[data-slot="capsule-dot"]`, 7px), icons (`svg` /
`[data-slot="capsule-icon"]`, 5px inline / 8px segment / 8–14px pill action) and trailing
circular actions (`[data-slot="capsule-action"]`, 2px concentric) tuck independently toward
the end-cap center (`(H_inner - d) / 2`). Compact count pills enforce `min-inline-size = block-size`
(18px) so single digits stay circular.
All nonzero padding, margin and gaps use the appropriate category scale or aliases.
Zero, auto margins and hairline seams are structural exceptions, not new density
levels. Negative margins may cancel an owned boundary, not invent a new gap.
Container spacing uses 4px multiples (4/8/12/16/24/32px); 2px and 6px
control-internal spacing remains unchanged. Use `p-basalt-card`, `gap-basalt-layout`,
`gap-basalt-space-sm`, etc. Default nav insets and field gaps remain 8px. Selectable rows use 8px horizontal / 6px vertical
insets and an 8px icon gap. Sidebar destinations, menus and editable navigation
retain this compact role. One component
owns each boundary: nested sections must not accidentally double the same inset.
Distinct surface, column and semantic-slot boundaries may compose their spacing.
Indented detail content may derive its alignment from the row inset, icon width
and gap; this is not another density tier.

Existing numbered `--basalt-space-*` tokens are a geometry scale for icons,
media and shell widths. They are not an alternative margin/padding scale.

## Component categories and natural size

Choose a category before implementing a component. A composite's root and its
children can have different categories. Root module inventory:

| Category                 | Reference                               | Component modules                                                                                                                                                                                                                                                                                                                        |
| ------------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inline                   | 22px single line                        | `badge`, `kbd`, `tag-badge`                                                                                                                                                                                                                                                                                                              |
| Action                   | 34px default                            | `button`, `combobox`, `input`, `pagination`, `select`, `toggle`, `toggle-group`, `segment-control`, `autocomplete`, `sensitive-input`, `input-group`, `textarea`, `clipboard-text`, `inline-editable`, `multi-select`, `date-picker`, `icon-picker`, `tag-color-picker`, `theme-toggle`, `table-pager`                                   |
| Banner                   | 38px single line                        | `banner`, `toast`                                                                                                                                                                                                                                                                                                                        |
| Card / content surface   | Natural                                 | `layer-card`, `stat-card`, `login-badge`, `code`, `empty`, `file-dropzone`, `resource-list`, `upload-queue`                                                                                                                                                                                                                              |
| Layout / composite       | Natural                                 | `accordion`, `collapsible`, `app-header`, `app-shell`, `sidebar`, `editable-nav-item`, `breadcrumbs`, `page-header`, `section-rule`, `filter-bar`, `toolbar`, `grid`, `field`, `description-list`, `table`, `data-table`, `tabs`, `table-of-contents`, `responsive-master-detail`, `scroll-area`, `separator`, `chart`, `loading-screen` |
| Overlay composite        | Natural; triggers/actions follow Action | `dialog`, `alert-dialog`, `confirm-dialog`, `sheet`, `dock`, `popover`, `hover-card`, `tooltip`, `dropdown-menu`, `context-menu`, `command-palette`                                                                                                                                                                                      |
| Graphic / text primitive | Content-specific                        | `avatar`, `meter`, `progress`, `loader`, `spinner`, `skeleton`, `text`, `label`, `link`, `checkbox`, `radio`, `switch`, `slider`, `fab`                                                                                                                                                                                                  |

Graphic primitives preserve their intrinsic shape: a checkbox mark is not a
34px square and an avatar is not a text input. Their containing action rows use
the Action standard. Inline links retain surrounding typography. Floating and
mobile shell actions may use the shared 44px touch minimum for accessibility.
Charts use data geometry; their toolbars still follow Action and spacing rules.

The live catalog splits Components into Inline, Actions, Banners, Cards, Layouts,
Overlays and Primitives. Each begins with an Overview covering design reasoning,
geometry, interaction and best practices at `/ui/overview/<category>` (singular
category IDs). Nonvisual theme/link providers and engine-agnostic chart chrome live with Layouts. Blocks
retain a separate navigation group and overview; blocks still inherit
the root categories in the inventory above. Existing `/ui/<component>` URLs do
not change. Catalog navigation, filters and discovery share
`src/pages/ui/catalog-categories.ts`; guide content is application documentation,
not a separate set of component tokens or APIs.

The shared classes calculate natural size as follows:

- `basalt-inline`: 12px font, 16px line box + 2px padding each side + 1px border
  each side = 22px. Text wraps/grows rather than being clipped.
- `basalt-action`: 14px font, 24px line box + 4px vertical padding each side +
  1px border each side = 34px. Explicit `sm` (28px, 13px font on an 18px line box) and `lg` (40px, 15px font on a 22px line box) are shared
  size variants, not ad-hoc height utilities. Rectangular action controls tuck icon edges
  (sm 8px / md 10px / lg 12px) while keeping full text-edge insets; borderless `bleed` and
  `TabsList edge="flush"` pull leading/trailing labels flush without shrinking hit areas.
  Icon-only actions use a minimum derived from `1lh` (`icon-sm` is 28×28 with 14px icons;
  `icon` is 34×34 with 16px icons, shrinking to 32×32 square when `.basalt-action-inset`
  strips outer borders). Text-bearing inline icons are 14px (`sm`/`md`) or 16px (`lg`).
- `basalt-banner`: 14px font, 22px line box + 12px vertical padding = 46px.
  The outer boundary uses 16px horizontal / 12px vertical panel insets; internal
  icons and actions retain compact control spacing.
  Descriptions, wrapping and actions can make a banner taller.
- Action rows: 22px text line (`--basalt-line-row`) + 6px vertical padding each
  side = 34px. Body prose/code retain the 20px line box. Compound inputs own one
  outer border; inset children do not add another. Segmented tracks keep 13px text
  on a 20px line box: 30px items + 2px track inset per side = 34px. A horizontally
  scrolling SegmentControl viewport adds 4px clearance on all four edges and uses
  matching scroll-padding; this does not enlarge the ToggleGroup track.
- Sidebar destination and disclosure rows use the same 22px line box with 6px
  vertical padding (`--basalt-space-row-y`), yielding 34px reference rows
  (`--basalt-size-control`). Destinations and search use 13px (`--basalt-text-md`)
  text and 16px (`--basalt-size-icon-lg`) icons; uppercase group and partition
  labels use 11px (`--basalt-text-xs`).
- Cards, dialogs and layout containers have no mandatory height. Textareas and
  other multiline fields grow with content, then scroll when their configured limit is reached.

Do not use `height`, `max-height`, truncation or overflow clipping to force text
controls to a target. Use a line box, shared padding and optional minimums.
Constrain scroll regions, not their individual text rows. Long labels, loading
indicators, validation text and 200% text zoom must remain usable.

Reading surfaces such as code panels contain horizontal overflow without trapping
vertical page scrolling. Use axis-specific overscroll: contain X, allow Y to chain.
Natural-height code leaves vertical scrolling to its ancestor; height-constrained
code scrolls internally and hands off at its top/bottom boundary. Keep native wheel
and touch behavior instead of intercepting events or converting vertical deltas
into horizontal movement. Modal scroll locks and editable text inputs have separate
interaction contracts; do not change their containment as a global workaround.

## Radius, typography and color

- Radius choices: `--basalt-radius-xs` (.25rem / 4px for micro controls: checkbox, kbd, inline code, loader, meter cells, skeleton lines, accordion triggers, and 8px-framed nested chips/tiles), `--basalt-radius-sm` (.375rem / 6px for 28px compact controls, modal/toast close buttons, menu/command/combobox/picker items, compact-inset thumbnails/swatches, and chips), `--basalt-radius-md` (.5rem / 8px for 34–40px standard controls, inputs, nav rows, and banners), `--basalt-radius-lg` (.75rem / 12px for cards, dialogs, anchored overlays, toasts and tile buttons), `--basalt-radius-xl` (1rem / 16px for `ContentIsland` outer L1 framing), and `--basalt-radius-full` (circles and capsules); `none` and `inherit` (`rounded-basalt-inherit`) are structural choices. Semantic aliases (`--basalt-radius-island` → `xl`, `--basalt-radius-card` → `lg`, `--basalt-radius-widget` → `md`, `--basalt-radius-badge` → ISO/IEC 7810 ID-1) reference those choices.
- Continuous corners: Every non-full Basalt radius utility (`rounded-basalt-*` and directional variants), `.basalt-login-badge`, moving hover/command highlight layers, and `.landing` rectangular surfaces progressively enhance via `@supports (corner-shape: superellipse(1.6))` to `--basalt-corner-shape: superellipse(1.6)` with `--basalt-corner-scale: 1.35` optical compensation so curvature starts smoothly from zero at straight edges while borders, `ring-1`, image clips, shadows and focus outlines track the exact superellipse contour. Non-supporting browsers fall back cleanly to the unscaled circular radius tokens (`1×`, `round`). Circles and capsules (`rounded-basalt-full`) lock `corner-shape: round`, and `.basalt-focus-frame::after` / `rounded-basalt-inherit` explicitly propagate `corner-shape: inherit`.
- Nested concentric corners: Inner corners follow a four-zone piecewise concentric rule anchored on the 12px (`--basalt-radius-lg`) card/overlay frame: effective gap `g <= 6px` uses strict subtraction `R_in = R - g`; `6 < g <= 15px` locks to `6px` (`--basalt-radius-sm`: overlays, `IconPicker`, `DatePicker`, `MultiSelect` + hover highlight, `UploadItem`, `PalettePage` swatch cards, and `LayerCard padding="sm"`); `15 < g <= 24px` transitions smoothly to `8px` (`--basalt-radius-md`: `LayerCard padding="md|lg"`, `Dialog`); `g > 24px` recovers to `12px` (`--basalt-radius-lg`: `LayerCard padding="xl"` at 32px). Border accounting follows true box geometry: CSS `border` draws inward and consumes visual inset (`g = p + b`), whereas Tailwind `ring-1` (`box-shadow: 0 0 0 1px`) expands outward around the border box (`(R + 1) - (p + 1) = R - p` — never double-subtract `ring-1`). Smaller 8px frames (`TagColorPicker`, horizontal `ScrollArea`) step down to `4px` (`--basalt-radius-xs`), and large landing frames compute exact concentric inner radii (`28px` `.landing-console` / `.landing-feature` with `1px` border + `12px` padding → `15px` `--landing-radius-nested`; `14px` `.landing-surface-island` → `6px`). At the container level, `--basalt-nested-radius` resets on every `[data-basalt-surface-root]` and `[data-basalt-surface]` boundary so outer padding never leaks into nested cards, while unstructured `[data-card-padding="sm"]` (`6px`) and `[data-card-padding="xl"]` (`12px`) automatically adapt descendant `.basalt-action.rounded-basalt-md` controls without altering compact `sm` controls or `rounded-basalt-full` pills.
- Typography is positional, not component-specific. Use only the seven font-size
  tokens below, with `--basalt-leading-*` for line boxes. Do not shrink text to
  fit a fixed box or introduce responsive intermediate sizes.

  | Tier          | Reference         | Token / utility                           | Roles                                                                                                                                                                                                                                                                                                                                                                |
  | ------------- | ----------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Micro         | 11px / `.6875rem` | `--basalt-text-xs` / `text-basalt-xs`     | Compact 24px avatar initials (`AvatarInitials size="sm"`), compact `Meter size="sm"` readouts, sidebar group/partition labels and search `<kbd>`, dense chart micro-labels and tertiary metadata                                                                                                                                                                     |
  | Auxiliary     | 12px / `.75rem`   | `--basalt-text-sm` / `text-basalt-sm`     | Badges, TagBadges, table column headers (`TableHead`), field hints/errors, `SectionRule` uppercase labels, secondary/footer metadata, chart axes/legends/tooltips, and inline `Code`                                                                                                                                                                                 |
  | Compact       | 13px / `.8125rem` | `--basalt-text-md` / `text-basalt-md`     | `Table` / `DataTable` body cells and `TableCaption`, `size="sm"` compact controls (`Button`, `Input`, `SelectTrigger`, `Toggle`, `Textarea`), `Sidebar` destinations and search, `SegmentControl` / `ToggleGroup` items, `CodeBlock` / `CodeHighlighted` source and header filenames, `ClipboardText`, `PopoverDescription`, and `Text size="sm"` / `variant="mono"` |
  | Body          | 14px / `.875rem`  | `--basalt-text-base` / `text-basalt-base` | Body prose, default interactive controls and option rows, `Label`, `LayerCard.Header asChild`, `StatCard` / `Popover` / `Empty` titles, PageHeader and modal/sheet descriptions                                                                                                                                                                                      |
  | Card title    | 15px / `.9375rem` | `--basalt-text-lg` / `text-basalt-lg`     | Structured non-`asChild` `LayerCard.Header` headings and dashboard panel headings                                                                                                                                                                                                                                                                                    |
  | Section       | 18px / `1.125rem` | `--basalt-text-xl` / `text-basalt-xl`     | Section/category h2/h3 headings, SectionRule variant="heading" h2, modal/drawer titles                                                                                                                                                                                                                                                                               |
  | Page / metric | 24px / `1.5rem`   | `--basalt-text-3xl` / `text-basalt-3xl`   | Page main title (PageHeader h1) and primary KPI numerals (StatCard value and dashboard metrics)                                                                                                                                                                                                                                                                      |

  The only independent display-scale exemptions are LandingPage
  (`src/styles/landing.css`), LoginPage (`src/pages/LoginPage.tsx`) and the 404
  display in NotFound (`src/pages/NotFound.tsx`, `text-basalt-10xl` only). Every
  other `src/` font-size class must use one of the seven canonical utilities.
- **Typefaces, line boxes, and icons.** All in-app copy and headings share `Inter`
  (`--basalt-font-display: var(--basalt-font-sans)` with CJK fallbacks `"PingFang SC"`,
  `"Hiragino Sans GB"`, `"Microsoft YaHei"`), paired with `JetBrains Mono`
  (`font-variant-ligatures: none`); `DM Sans` and `Instrument Serif` are isolated to the
  Landing route, and packages optionally self-host Inter + JetBrains Mono via
  `@nocoo/basalt/fonts.css`. Every canonical scale tier resolves to an integer line box
  (`16px` xs/sm, `20px` md/base/lg, `24px` xl, `30px` 3xl via `--basalt-leading-tight: 1.25`),
  and uppercase auxiliary labels share `tracking-wider`. `.basalt-ui` enables
  `font-optical-sizing: auto`, suppresses mobile WebKit tap flash (`-webkit-tap-highlight-color: transparent`),
  and sets `touch-action: manipulation` on interactive controls; display/section/dialog/card/empty
  titles apply `text-balance` while descriptions apply `text-pretty`, and numeric grids including
  `DatePicker` calendar days enforce `tabular-nums`. Lucide icons with default `stroke-width="2"`
  scale optically across icon tiers (`--basalt-icon-stroke-sm: 1.85` at 12px, `--basalt-icon-stroke-md: 1.65`
  at 14px, `--basalt-icon-stroke-lg: 1.5` at 16px, `--basalt-icon-stroke-display: 1.25` at 24px)
  so physical stroke weight stays visually uniform (~1px) across sizes.
- Surfaces preserve the L0/L1/L2/L3 island hierarchy (`95%` / `98%` / `100%`
  light matte island ladder with `#fff` control fills and `98%` recessed `LayerCard.Well`;
  `7.5%` / `10%` / `12.5%` / `15.5%` dark depth ladder with `10%` recessed `LayerCard.Well`
  and `16.5%` `--basalt-popover` on overlays).
- Popup layers follow a strict three-tier positioning and scrim contract, always without
  `backdrop-filter`:
  - **Modals** (`Dialog`, `AlertDialog`, `ConfirmDialog`, `CommandPalette`) center in
    the viewport (`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`) with a
    `1rem` + safe-area margin (`max-h-[calc(100dvh-2rem-var(--basalt-safe-top)-var(--basalt-safe-bottom))] max-w-[calc(100vw-2rem-var(--basalt-safe-left)-var(--basalt-safe-right))]`), setting
    `data-basalt-surface-root` and `data-basalt-floating` (`100%` light / `16.5%` dark)
    with `shadow-basalt-modal` and `ring-1 ring-basalt-border` over `bg-basalt-scrim`
    (`data-[state=closed]:pointer-events-none`). `CommandPalette` fixes panel height at
    `h-[min(28rem,calc(100dvh-2rem-var(--basalt-safe-top)-var(--basalt-safe-bottom)))]` so filtering never shifts the centered search
    input vertically.
  - **Drawers** (`Sheet`, `SidebarDrawer`, overlay `Sidebar`, overlay `Dock`) anchor to
    viewport or local frame edges with `shadow-basalt-modal` over `bg-basalt-scrim` with
    exit `pointer-events-none` (`Sheet` syncs scrim fade to `350ms/250ms` slide, applies
    directional `--basalt-safe-*` inset padding and close-button offset via `.basalt-sheet-panel`,
    falls back to `overflow-y-auto overscroll-contain` with optional `SheetBody`, and bounds
    `top`/`bottom` sheets to `h-auto max-h-[85dvh]`; `SidebarDrawer` expands width by
    `--basalt-safe-left` clamped to `100vw` and closes automatically when crossing `>= 768px`;
    overlay `Dock` scopes an `absolute` scrim to its parent frame).
  - **Anchored floaters** (`Popover`, `HoverCard`, `DropdownMenu`, `ContextMenu`,
    `Select`, `Combobox`, `MultiSelect`, `DatePicker`, `IconPicker`, `Tooltip`) anchor to
    their trigger or pointer (`OVERLAY_GAP = 4px` / `MENU_GAP = 8px`) with no scrim,
    using `floatingSurfaceClass()` (`bg-basalt-popover`, `shadow-basalt-floating`,
    `border-basalt-border`).
- `LayerCard` adds an inward `ring-1 ring-inset ring-basalt-border/80` perimeter
  (with a matching `::after` inset hairline on structured cards so opaque `LayerCard.Well`
  or attached children never paint over it) and edge-lit `--basalt-shadow-card` in both
  themes; `outlined` strengthens the perimeter. Nested cards (`[data-basalt-surface] [data-basalt-surface]`)
  automatically drop outward drop shadows (`--basalt-shadow-card-nested`) so inner borders and
  shadows cannot clip against `overflow-hidden` or scroll containers; prefer `LayerCard.Well`
  for recessed sub-sections, and when wrapping a top-level `LayerCard` in a custom `overflow-*`
  container, keep `min-w-0` and `>= 4px` (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`)
  clearance for outer drop shadows and focus rings. Structured non-`asChild` headers use 15px semibold foreground text with
  tight tracking; disclosure headers slotted with `asChild` retain 14px medium text.
  Controls contrast with their parent: secondary/control buttons and inputs fill with
  `--basalt-control-fill` (`#fff` in light mode; `--basalt-secondary` on roots and
  `--basalt-bright` inside cards in dark mode) with edge-lit `--basalt-shadow-control`
  and refined translucent `--basalt-input` borders (`0 0% 10% / 0.22` light, `0 0% 93% / 0.20`
  dark; stepping to `--basalt-input-hover` on hover and promoting to `>= 3:1` under
  `@media (prefers-contrast: more)`). Text fields (`Input`, `Textarea`, `InputGroup`,
  `SelectTrigger`, `Combobox`, `DatePicker`, `MultiSelect`) use single-ring `.basalt-field-focus`
  focus styling (`border-color: hsl(var(--basalt-ring))` + `0 0 0 3px hsl(var(--basalt-ring) / 0.18)`
  so focus tracks the active theme accent without double borders, falling back to `2px solid Highlight`
  in `forced-colors`). Textless geometric micro-controls (`Checkbox`, `Radio`, unchecked `Switch`,
  `Slider` track) use dedicated high-contrast `--basalt-track-border` (`0 0% 54%` light, `0 0% 45%`
  dark) so they remain unmistakable without weighing down full-width form inputs. Solid
  `--basalt-primary` / `--basalt-danger-solid` actions use saturated ink-safe fills with
  `--basalt-shadow-solid` (white foreground contrast `>= 4.5:1`); `outline` renders transparent
  control-border framing (`Button` and `Toggle` share `border-basalt-input`), while secondary
  toolbar icon actions prefer `variant="ghost"`. `SegmentControl` and `ToggleGroup` support
  `appearance="surface"` + `fullWidth` for recessed L1 modal/form mode switchers with an elevated
  L2 sliding thumb. Hover uses `--basalt-hover`, `--basalt-input-hover`, `--basalt-primary-hover`,
  or `--basalt-danger-solid-hover`, not caller opacity.
- Accent links, inline icon/text highlights, and focus rings read `--basalt-link`
  (`--basalt-primary` in light mode; lifted `204 90% 70%` in dark mode), while solid
  primary actions/badges stay on `--basalt-primary` (`204 90% 40%` in dark mode with
  white text).
- Elevation uses shared shadow tokens only (`--basalt-shadow-control`, `--basalt-shadow-kbd`,
  `--basalt-shadow-solid`, `--basalt-shadow-card`, `--basalt-shadow-card-foot`, `--basalt-shadow-floating`,
  `--basalt-shadow-modal`, `--basalt-shadow-well`, `--basalt-shadow-knob`); do not use raw Tailwind
  `shadow-sm`/`shadow-md`/`shadow-lg`/`shadow-xl` utilities or `backdrop-filter`. Both light and
  dark surfaces carry subtle top specular rims (`--basalt-shadow-control`, `--basalt-shadow-card`),
  `Kbd` keycaps add a bottom physical bevel (`--basalt-shadow-kbd`) with square single-key minimums
  (`min-w-basalt-5`/`6`), and media/avatar/swatch frames apply `.basalt-media-frame` (`::after`
  translucent `--basalt-hairline` inner ring inheriting `border-radius` and `corner-shape`) to
  prevent light-on-light or dark-on-dark edge bleed.
- **Tactile physics, directional overlays, scroll fades, and touch ergonomics.** Interactive
  surface buttons (`default`, `secondary`, `destructive`, `outline`, `ghost`) share a subtle inward
  press detent (`active:scale-[0.975]`), `Switch` thumbs spring (`--basalt-motion-spring`) and
  elongate directionally on press (`.basalt-switch:active`), and `Slider` thumbs rely solely on
  `shadow-basalt-knob` without a duplicate outer border. Anchored `.basalt-floating` panels emerge
  4px (`--basalt-floating-offset`) from their `data-side` trigger edge with asymmetric timing
  (`180ms` enter / `130ms` exit), `Tabs` sliding indicators use pill caps (`rounded-basalt-full`),
  horizontal scroll viewports (`SegmentControl`, horizontal `ScrollArea`) progressively enhance
  soft edge fades via `.basalt-scroll-fade-x` (`animation-timeline: scroll(x self)`) and
  vertical navigation edge fades on `SidebarNav` via `.basalt-scroll-fade-y` (`animation-timeline: scroll(y self)`), and compact
  controls (`Checkbox`, `Radio`, `Switch`, `Slider` thumb, `FilterChip` dismiss, modal close)
  apply `.basalt-touch-target` to expand centered hit areas to 44px (`--basalt-size-touch`) solely
  under `@media (pointer: coarse)` with zero desktop layout shift. All motion honors
  `prefers-reduced-motion: reduce`.
  `Popover` sets `arrow={false}` by default; opt in with `arrow` only when directional
  anchor attribution is needed.
- Recessed control tracks and placeholders use `--basalt-well` (`hsl(var(--basalt-foreground) / 0.065)`
  light, `0.1` dark) paired with `--basalt-shadow-well` (`Switch` unchecked tracks, `Slider` and
  `Meter` tracks, `Skeleton`, and `Empty` icon wells), keeping `LayerCard.Well` distinct on
  `L1` (`--basalt-card`). `Checkbox` and `Radio` rest in neutral matte wells
  (`border-basalt-border` + `bg-basalt-control` + `shadow-basalt-well`) and promote to solid
  `--basalt-primary` + `--basalt-shadow-solid` with `animate-basalt-check-in` when active. `Switch`
  defaults to compact `18×32px` (`sm` `16×28px`) with a `shadow-basalt-knob` thumb; `Slider`
  thumbs share `shadow-basalt-knob`; `Accordion` pairs `--basalt-border` item dividers with
  `basalt-accordion-down`/`up` height-and-opacity disclosure motion.
- **Status tones.** Status feedback across `Badge`, `Banner`, and `Toast` uses five
  unified tones (`neutral`, `info`, `success`, `warning`, `danger`). Neutral uses the
  shared foreground/background/border tokens; each semantic tone defines four tokens
  (`--basalt-{tone}` ink with `>= 4.5:1` contrast on surfaces and tint, `--basalt-{tone}-tint`
  soft fill, `--basalt-{tone}-solid` saturated fill, and `--basalt-{tone}-solid-foreground`
  white text). Former `--basalt-destructive*` tokens merge into `--basalt-danger-solid*`.
  `Badge` defaults to `tone="neutral"` + `variant="soft"` (`solid` is reserved for
  high-emphasis counts), and table status cells use `soft` + `dot`; non-semantic
  hue labels belong only to `TagBadge`. `Toast` renders all tones on `--basalt-popover`
  and signals tone strictly through its icon color (`[&_[data-icon]]:text-basalt-{tone}`).
- Semantic states, tags, data series and brand imagery may choose semantic
  palettes; keep foreground/background pairs and verify both themes. Centralize
  shared values rather than declaring hex colors in component classes. Site-only
  scenery tokens live in `src/styles/site-tokens.css`, not in reusable controls.

## Selection and navigation hierarchy

- Neutral selection uses `--basalt-selected` and `--basalt-selected-foreground`,
  contrasting clearly with its container: a smoked neutral tint (`0 0% 10% / 0.055`)
  plus `--basalt-selected-edge` hairline in light mode, and a raised `22%` neutral
  surface plus `--basalt-selected-edge` top rim in dark mode — never decorative
  `accent` or `muted` fills. Do not add decorative side bars, outer selection
  outlines, or pseudo-element frames. Navigation uses foreground contrast and
  medium weight alongside fill; existing semantic checkmarks and tab underlines
  remain. Underline tabs use active foreground text and the bottom indicator only,
  without a rounded box or selected background. Both primary and secondary text
  retain at least 4.5:1 contrast.
- Hover is transient neutral shading: `--basalt-hover` tints foreground ink (`4%`
  in light mode, `6%` in dark mode) so hover remains quieter than committed
  selection across any accent hue. Moving menu and command highlights use this
  uniform fill, without gradients or decorative borders. `CommandPalette` renders as
  a single unified floating frame.
  SegmentControl and ToggleGroup selected items use `--basalt-primary` and its
  contrast-corrected foreground; they are accent controls, not neutral navigation.
  Neutral row selection retains its independent selected tokens.
  Selection remains painted on its own row when the shared hover layer moves
  elsewhere. The layer animates transforms, not a second React state per item.
  Multi-selection paints every selected row, not only the current hover target.
  Typeahead and command active descendants are transient candidates, not committed
  choices; retain their moving layer instead of painting an instant second fill.
- Use the component's `active`, `selected`, `value` or `pressed` API. Neutral
  Button variants honor `aria-pressed` / `aria-current`; application controls must
  expose that state instead of switching to a gray secondary variant alone.
  Checkbox/radio/switch glyphs, primary/destructive actions and semantic diff
  colors keep their semantic fills. Color swatches retain their actual palette.
- Keyboard focus is separate from selection. Ordinary focus uses a 1px theme
  `--basalt-ring` stroke with a 2px outer offset; flush structural targets use the
  same stroke inset with a 2px negative offset (`basalt-focus-inset`). External
  focus targets need 4px clearance inside their nearest clipping container;
  existing padding of at least 4px counts and is not stacked. Forced-colors mode
  may use a 2px system outline. Focus causes no layout shift, and error indicators
  remain independent. Navigation uses inset focus so overflow and collapsed groups
  cannot clip it. Overlay search headers (`CommandPalette`, `Combobox`) own
  focus for the overlay lifetime: no ring (the caret is the indicator, and a
  square inset ring would clip on the overlay's top corners), and the header row
  mirrors the menu rhythm (6px inset + 8px row padding) so the search icon and
  text share the item icon and label columns. Disabled controls retain
  subdued opacity and cannot become moving-hover targets; selection never lowers
  opacity or mutes its primary label.
- SidebarPartition is a calm major section label (11px / `text-basalt-xs`, medium,
  uppercase, muted foreground, 16px top spacing, optional `count` pill beside the
  label and trailing `action`). SidebarGroup is a compact disclosure label (11px /
  `text-basalt-xs`, semibold, uppercase, 22px line box, 6px vertical / 8px
  horizontal inset, 12px group separation, supporting controlled
  `open`/`onOpenChange`, static `collapsible={false}`, `count` pill beside the
  label wired via `aria-labelledby`/`aria-describedby`, `chevronVisibility`, and
  `SidebarGroupAction`), not a destination or hover-highlight target. Ordinary
  sidebar destinations use 13px (`text-basalt-md`) text and 6px vertical / 8px
  horizontal row insets; structured `SidebarItem` props (`icon`, `label`,
  `subtitle`, `count`, `countTone`, `badge`, `shortcut`, `dot`, `loading`,
  `external`, sibling `actions`, `tooltip`) auto-collapse to a centered icon
  button with tooltip and corner status dot on the collapsed rail while keeping
  focus identity (`asChild` and freeform `children` are separate mutually
  exclusive modes). `SidebarAction` (button or link CTA), `SidebarSwitcher`
  (compose with outer trigger via `asChild`), `SidebarSubList` (guide-line nested
  list aligned to the rail axis), and `SidebarCard` (L2 footer/status div or
  button with optional collapsed beacon) follow the same rail axis. `SidebarUser`
  supports mutually exclusive `menu` or identity/sign-out modes with `subtitle`,
  `signOutDisabled` (for buttons and links), and stationary 16px avatar geometry
  across collapse and peek. `SidebarProvider` accepts SSR-safe `storageKey`
  persistence, and `SidebarDrawer` defaults `showCloseButton={false}` so it
  never overlaps `SidebarToggle mode="dismiss"`. Sidebar owns
  a private 24px content column: its 16px region inset composes with the row's
  8px inset, without changing the shared 8px navigation inset used by other
  components. Header, search, group and destination content align to that column;
  the footer uses a fixed 16px avatar inset so its 36px avatar stays stationary
  through collapse and gains a hairline divider when `SidebarNav` has overflow
  below the fold. `SidebarBrand` centers its 24px logo on the 20px brand column,
  keeping the logo center on the 68px rail axis during the width transition. Its action remains
  reachable below the header when collapsed. Groups preserve keyboard expansion
  and chevron motion; collapsed rails omit labels and insert short centered
  separators between groups. Icons stay centered on the 68px
  collapsed rail. Do not trade the rail axis for a global left-edge alignment.
- Content wells use the actual surface hierarchy, not selected tokens or muted
  fills. Skeletons, progress tracks and decorative code marks may remain subdued.
  Skeleton shimmer uses foreground at 10% opacity so it remains visible in both themes.
- The first eight numbered chart tokens resolve to distinct colors in both themes;
  supplementary series use matte HSL values independently of the control accent.
  Sparkline bars use uniform full opacity, never positional dimming.

## Motion and performance

Motion is on by default and owned by the component, never by a required example
prop. Use shared durations (120 / 180 / 280ms) and nonlinear
`cubic-bezier(.22, 1, .36, 1)` for interaction. Portal enter/exit and sheet motion
have dedicated shared duration/easing tokens. Continuous progress spinners may
use linear motion; decorative motion pauses off-screen/in background tabs.

- Prefer transform and opacity. Rotate disclosure chevrons and smoothly reveal
  content with the shared Radix measured-height animations. Avoid transition-all,
  animated blur on every hovered row, permanent will-change, or a timer per row.
- One moving hover background per list. Coalesce reads into one animation frame,
  do not remeasure the same row for pointer movement, and write geometry without
  React rerenders. Nested lists are isolated. Disabled and hidden rows cannot
  become targets; keyboard selection/focus works independently of pointer hover.
  Sidebar hover starts at the pointer's row and disappears there. It never uses
  the current route or stale pointer focus as an entry/exit destination. Only
  continuous movement between hovered rows animates; gaps and disclosure labels
  end that sequence. Keyboard focus retains its independent focus indicator.
- Selection indicators snap to the first valid measured selection before paint.
  Never animate from `(0, 0)`, including controlled initial values, non-first
  segments, remounts or initially hidden panels. Animate only between established
  user selections. Resize/font/layout changes snap; redundant observer delivery
  must not interrupt an in-flight selection animation.
- Do not observe the moving highlight as content or respond to its own transition
  completion. Disconnect observers/listeners and cancel frames on unmount.
- `prefers-reduced-motion: reduce` disables spatial motion, entrance effects and
  shimmer without hiding content or delaying access. Keep exit nodes mounted
  through the primitive's closing state, and preserve focus restoration.

## Page composition

Application pages, including every catalog category overview, use the same
composition: `ContentIsland` owns the outside inset, `PageHeader` owns the page
title/actions/filters, `SectionRule` owns region headings, and `LayerCard` owns
content surfaces. The catalog's app-local `ShowcasePage` composes the header and
section gap. All routes under `DashboardLayout` use it, including missing/planned
catalog states and source viewers. Do not add a second `main`, viewport height,
page background, wrapper card or page padding inside the island. A bounded
application workspace can use `h-full min-h-0`; it must not create a nested viewport.

Every catalog route uses the same ShowcasePage header: 24px main titles
(`text-basalt-3xl`), 14px descriptions (`text-basalt-base`) on a 20px line box,
8px title separation and a 65ch maximum reading width. Page sections use 24px
separation regardless of route category. PageHeader size choices must preserve
the same positional font sizes; catalog pages do not override the shared scale.
ShowcasePage marks `variant="document"` for the library index, category guides,
component documentation and source viewers.
The shell owns the complete breadcrumb trail from Dashboard through the library,
category and component to the current route. Ancestors are links; the current
route appears once as nonlinked text with aria-current. Source views include their
component parent. Narrow headers keep every segment reachable by scrolling the
breadcrumb region without overflowing the page.
Document sections use `SectionRule variant="heading"`: 18px (`text-basalt-xl`)
sentence-case headings without the compact dashed rule. Component previews retain their own
scope; document typography must not cascade into copied controls. Headers have
natural height, no scenic wrappers, negative insets or fixed empty openings.

Scrollable gallery previews reserve 8px of internal space on every edge for
control rings, focus outlines and shadows. Padding outside the scroll viewport
does not protect that paint. Center previews safely so oversized content keeps
its leading edge reachable. Multi-column Table and DataTable examples
span the category grid; do not squeeze a working data surface into a half-width
thumbnail. Compact examples such as TablePager retain their smaller grid cells.
The component library uses one LayerCard per category, separated by 24px. Each
category uses LayerCard.Header above its grid, not individual cards per component.
Its light surface is white-toned; dark mode uses the same surface hierarchy rather
than a fixed white fill.

Cards with distinct heading/body regions use `LayerCard.Header` and
`LayerCard.Body`; use one Body for related content with a shared internal gap,
not a padded Body for every line. Short overview prose blocks may keep their
heading and text in one unstructured card inset without Header/Body slots.
Structured roots and slots must not receive extra outer padding or margins.
Unstructured cards select `padding` rather than overriding it with utilities.
Do not paint a fixed surface onto LayerCard or recreate cards with rounded,
painted divs. Use library controls and tables instead of rebuilding their spacing,
focus, selection and motion in page CSS. Semantic color overrides and purposeful
chart/canvas geometry remain separate from shared control geometry.

### Island hierarchy

The shell is L0 (`--basalt-background`, `95%` light / `7.5%` dark), defaulting to
`AppShell layout="responsive"` (document scrolling below 768px for Safari chrome collapse,
bounded panes at 768px+; opt into `layout="workspace"` explicitly for bottom-pinned chat/canvas
views) and `AppHeader sticky="mobile"` (sticky below 768px on L0 outside `ContentIsland` to
match `theme-color`, or L1 `--basalt-card` inside an edge-to-edge `ContentIsland`). Direct
`[data-basalt-main] > [data-basalt-island]` children own their responsive outer margins (`8px`
mobile inset, `0px` mobile edge-to-edge, `12px` desktop) without an extra wrapper `<div>`.
Global safe-area tokens (`--basalt-safe-top/right/bottom/left`) feed `AppShell`, `Sheet`,
`SidebarDrawer`, `Dialog`, `CommandPalette`, `Fab`, and `Toaster`. `ContentIsland`
is the L1 canvas (`--basalt-card`, `98%` light / `10%` dark); its first `LayerCard`
islands are L2 (`--basalt-secondary`, `100%` pure white in light mode, `12.5%`
elevated in dark mode). Inside a `LayerCard`, `LayerCard.Well` recesses to L1 (`98%`
light / `10%` dark) with `--basalt-shadow-well`.

Inside `ShowcasePage` / `ContentIsland`, only structural chrome sits directly on
L1: `PageHeader`, `SectionRule` headings, and top-level navigation tabs or filter
bars that are not attached to a single card. All substantive content blocks MUST
be encapsulated inside L2 `LayerCard` islands: rationales, guidelines, lists,
forms, interactive demos, tables, and empty or loading states. A region heading
does not make its content a surface. Revealed filter forms belong in a `LayerCard`,
not directly on the L1 canvas. Keep page and region headings outside the content
islands rather than wrapping the whole page in another card.

### Alignment hierarchy

Alignment is local to a meaningful scope, not a requirement that every text node
start at the page edge. Establish the outer rail before composing the inner one:

| Scope           | Alignment rule                                                               |
| --------------- | ---------------------------------------------------------------------------- |
| Page            | PageHeader and region edges share the ContentIsland rail                     |
| Surface         | Header, body and footer share their panel inset                              |
| Field or column | Labels, controls and values follow that group's start or end rail            |
| Semantic slot   | Checkboxes, row numbers and status glyphs reserve their own consistent space |

Related text keeps its rail across sorting, selection and missing optional icons.
Numeric headings and values share the end rail; a sort glyph sits inward of that
label with a 4px gap rather than pushing it away from the values. Reserve the same glyph slot
for Keep, Add and Remove instead of indenting only changed rows. Ordinary button
padding is not a table-header inset. Preserve the focus target through a shared
header control rather than compensating with negative page margins.

Table cells keep 12px horizontal / 8px vertical insets and 44px reference rows.
`density="compact"` selects 36px rows with 4px vertical insets for denser workspaces.
Headers use 12px medium weight without wide tracking; body cells and captions use the 13px compact tier. Body rows have a subtle bottom
hairline except the last row; the native separate-border layout paints that
hairline on cells as well. Striping is off by default; `Table striped` opts into
alternating current-surface row fills, independently of hover and selection.
An edge attached to a panel uses `--basalt-space-table-edge` (the panel's 16px
horizontal inset), independently of the space between columns. DataTable owns
this through `edge="attached"`; native Table compositions can use
`ps-basalt-table-edge` and `pe-basalt-table-edge` on the corresponding edge cells.
A full-width cell uses both. Simple tables without rowSpan or nested tables may
instead opt into automatic first/last-cell alignment through a wrapper marked
`data-basalt-table-container` and `data-edge="attached"`. The column owner must
mark actual edge cells explicitly for rowSpan or nested tables. Row fills and
header rules remain full width. An already inset table retains the default cell spacing.
TableCaption owns its 16px horizontal and 12px vertical panel insets, without an
outside margin. Its text must not touch an enclosing table frame's bottom edge.
`DataTable` pairs staggered `Skeleton` widths (`84%` / `60%` / `72%`) while
loading, a `CircleAlert` `text-basalt-danger` icon in error states, and `<Empty size="sm" />`
for string empty states.

Purposeful nesting, such as a preview's focus clearance around a self-contained
surface, remains valid. Increase the separation between groups before increasing
every inner gap; breathing room comes from distinguishable groups and adequate
content width, not uniformly loose controls or one global density multiplier.

### Container boundary ownership

Choose the boundary before choosing a spacing token. A valid token on the wrong
owner is still a design error:

| Boundary                            | Owner                                             | Composition                                                                              |
| ----------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Page/region separation              | `ShowcasePage` / `SectionRule`                    | Layout gaps, no second page inset                                                        |
| Painted content or navigation panel | `LayerCard`                                       | Header and Body slots, never an unpadded painted div                                     |
| Full-width disclosure heading       | `LayerCard.Header asChild`                        | Slot onto `CollapsibleTrigger`; one hit target, 16/12px insets                           |
| Expanded prose or fields            | `LayerCard.Body`                                  | Inside `CollapsibleContent unstyled`; one 16px inset                                     |
| Attached code                       | `CodeBlock attached` / `CodeHighlighted attached` | Direct child of unstyled disclosure; code owns its 16/12px insets                        |
| Edge-to-edge table/list             | Its row/cell components                           | Direct card child; panel inset on edge cells, no Body with `p-0` or compensating margins |
| Compact status/action strip         | `Banner`                                          | Control spacing, not a hand-drawn card                                                   |

Collapsible owns visibility, focus semantics and motion; it does not add another
surface. Its default inset is for plain standalone text. Use `unstyled` when a
child already owns spacing. Compose a full collapsible card as `Collapsible asChild`
around `LayerCard`, keeping Header directly under the card so slot detection works.
Never bury all card slots inside an opaque wrapper and rely on inferred padding.

Do not use native details/summary for dashboard or catalog disclosures; they bypass
the shared inset and motion contracts. The independent public landing FAQ remains
a deliberate no-JavaScript exception. Example preview, disclosure label, code title
and source text must align to the same horizontal inset. Attached code selects a
public prop, not caller border/radius/padding overrides. Sticky placement wrappers
own only position; their panel owns its background and inset.

Landing, error, static documents and full-page layout recipes keep
their independent root contracts; do not apply dashboard chrome to them. The landing
route additionally owns its marketing spacing, radius and display type scale, which
the compact global tiers cannot express; its CSS is exempt from those token rules and
keeps motion tokens only. Explicit
specialist controls remain in the palette demos: color swatches and native color
pickers display the colors being edited. Hidden file inputs and theme-preview
radio inputs preserve native form behavior. These exceptions are not permission
to recreate ordinary actions, selects or inputs.

### Standalone template isolation

Multi-region and full-viewport templates render in isolated `/view/:slug` viewports
outside `DashboardLayout` and are hosted individually inside per-template workbenches
at `/templates/:slug` (`TemplateDetailPage`), alongside four in-shell chart dashboards
under the **Templates** sidebar partition. Previews switch between Desktop, Tablet and
Mobile widths with optional local light/dark overrides and bidirectional anatomy focus.
Copied source uses consumer-normalized `@nocoo/basalt/*` imports, never catalog-private
`@/components/*` imports or host wrappers.

### Signal restraint

Neutral matte luminance (L0 to L3) owns hierarchy. Active or running work uses
restrained motion (`Loader`) on a neutral foreground. Saturated semantic hues
(`success`, `warning`, `danger`, `info`) are reserved for terminal outcomes, diffs
and SLA breaches, paired with text or icon labels.

## Enforcement and acceptance

`bun run design:check` scans library components/helpers, catalog pages and standalone
templates (`src/templates/`), including CSS, for raw spacing/type/radius/motion values, fixed action overrides
and inline design repairs. The landing route's own CSS is exempt from the spacing,
radius and type rules and still keeps motion tokens. Noncanonical Basalt font-size
classes are rejected, including responsive and important variants; only NotFound's
`text-basalt-10xl` display exemption remains scoped to `src/pages/NotFound.tsx`. It derives dashboard page requirements from App routes
and checks template ownership, duplicate slot spacing, recreated card surfaces,
ordinary native controls in pages and page-level control padding overrides.
It rejects compact control padding on content panels, raw application disclosures,
duplicate disclosure/body insets, zero-padding card-slot repairs and code-frame CSS
overrides. Navigation rows, tooltips and decorative marks retain their own roles.
Structural checks inspect JSX, not illustrative source strings. It also checks
this category inventory. It runs in
`.husky/pre-push`, **not** in dev, build or pre-commit. Unit tests exercise isolated
rule fixtures only; they do not run the full repository scan.

Static checking is a guard, not proof of appearance. Acceptance also requires
Tailwind and standalone builds, strict types/lint, unit coverage, keyboard and
reduced-motion behavior, both themes, narrow screens, wrapped text and enlarged
root fonts. Browser tests measure actual geometry and animation state; changing
class-name assertions alone does not certify visual correctness. Do not claim
browser acceptance when the environment cannot run it.
