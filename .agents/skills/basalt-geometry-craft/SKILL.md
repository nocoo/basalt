---
name: basalt-geometry-craft
description: "Maintain Basalt continuous corners, concentric nesting, capsule optical padding, media hairlines, Kbd form, and 4px spacing/proximity/visible-edge rules."
---

# Basalt Geometry Craft

Upstream maintainer skill for static shape, curvature, nesting, optical spacing, and edge boundaries in `packages/basalt` and the catalog (`src/`). Authoritative token tables live in `DESIGN.md` and `packages/basalt/src/styles/tokens.css`.

**Orthogonal boundary**: Owns box geometry (`border-radius`, `corner-shape`, capsule `padding-inline`, nested radius tokens, inner hairline rings, specular rims, keycap form). Does not govern icon strokes/typography (`basalt-ink-typography`) or motion/press/scroll/touch ergonomics (`basalt-tactile-motion`).

## 1. G2 Continuous Corners

- Progressive enhancement in `tokens.css`: default `--basalt-corner-shape: round` / `--basalt-corner-scale: 1`; under `@supports (corner-shape: superellipse(1.6))`, set `--basalt-corner-shape: superellipse(1.6)` and `--basalt-corner-scale: 1.35`.
- Every rectangular `rounded-basalt-*` utility (and directional variants in `tailwind.css`) consumes `--basalt-r-*` (scaled) plus `corner-shape: var(--basalt-corner-shape)`.
- Lock circles and capsules (`rounded-basalt-full`, directional `*-full`) to `corner-shape: round`.
- Propagate `corner-shape: inherit` on every overlay pseudo-element (`.basalt-focus-frame::after`, `.basalt-media-frame::after`, `rounded-basalt-inherit`) so rings, focus frames, and clips match the host contour.
- Never duplicate `--radius-basalt-*` in `@theme inline` alongside `@utility rounded-basalt-*` (causes duplicate rules and leaks `superellipse` into `rounded-basalt-full`).

## 2. Piecewise Nested Concentric Corners

Anchored on the 12px (`--basalt-radius-lg`) card/overlay frame:

| Effective gap `g` | Inner radius | Basalt mapping |
| --- | --- | --- |
| `g <= 6px` | `R - g` | Strict concentric subtraction |
| `6 < g <= 15px` | `6px` (`sm`) | Overlays, pickers (`IconPicker`, `DatePicker`, `MultiSelect` + hover list), `UploadItem`, `PalettePage` swatches, `LayerCard padding="sm"` |
| `15 < g <= 24px` | `8px` (`md`) | `LayerCard padding="md\|lg"`, `Dialog`, standard cards |
| `g > 24px` | `12px` (`lg`) | `LayerCard padding="xl"` (`32px`) action recovery |

- **Box-model border accounting**: CSS `border` draws **inward** and consumes visual inset (`g = p + b`). Tailwind `ring-1` (`box-shadow: 0 0 0 1px`) expands **outward** (`(R + 1) - (p + 1) = R - p`); never double-subtract `ring-1`.
- **Small & large outer frames**: 8px outer frames (`TagColorPicker`, horizontal `ScrollArea`) step inner items down to `4px` (`rounded-basalt-xs`). Large marketing frames in `src/styles/landing.css` compute exact concentric radii (`28px - 1px - 12px = 15px` via `--landing-radius-nested`; `14px` outer with `g = 13px` → `6px`).
- **Container contract**: `--basalt-nested-radius` resets to `var(--basalt-radius-md)` on every `[data-basalt-surface-root]` and `[data-basalt-surface]` boundary so outer padding never leaks into nested cards. Unstructured `[data-card-padding="sm"]` (`6px`) and `[data-card-padding="xl"]` (`12px`) adapt descendant `.basalt-action.rounded-basalt-md` without altering `sm` controls or `rounded-basalt-full` pills.

## 3. Dynamic Island Capsule Optical Alignment

- Use pure CSS `:has()` rules on `.basalt-capsule`, `.basalt-capsule-segment`, `.basalt-capsule-count`, and `.basalt-action.rounded-basalt-full` (zero JS measurement).
- Reserve extra horizontal inset on text edges to clear semicircular end-caps while tucking leading `[data-slot="capsule-dot"]`, leading/trailing `svg` / `[data-slot="capsule-icon"]`, and trailing `[data-slot="capsule-action"]` toward the end-cap center (`(H_inner - d) / 2`).
- Enforce `min-inline-size = block-size` on `.basalt-capsule-count` (`1.125rem`) so single-digit badges stay circular.
- All capsule tokens use `rem` so 16px and 20px root-font dimension tests pass identically in Tailwind and `standalone.css`.

## 4. Media Hairlines, Translucent Edges & Keycap Form

- **Anti-bleed inner hairline**: Apply `.basalt-media-frame` to avatars, image thumbnails, and color swatches; its `::after` paints `inset 0 0 0 var(--basalt-border-width) var(--basalt-hairline)` inheriting `border-radius` and `corner-shape` with zero layout shift.
- **Border token safety**: Keep `--basalt-border` as 3-channel HSL (`H S% L%`) for `ThemeStudio` and `hsl(var(--basalt-border) / alpha)` opacity syntax. Use `--basalt-hairline` / `--basalt-hairline-strong` (luminance-adaptive `hsl(var(--basalt-foreground) / alpha)`) and `.basalt-hairline-border` on tinted/selected surfaces and media rings.
- **Anti-clipping card perimeter & shadow clearance**: `LayerCard` uses inward `ring-1 ring-inset` (plus a `[data-card-structured]::after` / `[data-card-padding="none"]::after` inset hairline at `z-index: 20` inside an isolated card context so opaque sticky table headers, wells, and selected rows never paint over the perimeter) and automatically strips outward drop shadows on nested cards (`--basalt-shadow-card-nested`) with zero layout/padding shift. `AccordionContent` and `CollapsibleContent` apply zero-shift `-mx-basalt-space-sm px-basalt-space-sm` clearance so nested cards/focus rings are never clipped by `overflow-hidden`. Downstream callers wrapping a top-level `LayerCard` in custom `overflow-*` containers must keep `min-w-0` and `>= 4px` clearance.
- **Specular rims & `Kbd` form**: Keep light and dark top specular highlights paired on `--basalt-shadow-control` and `--basalt-shadow-card`. `Kbd` keycaps consume `--shadow-basalt-kbd` (top highlight + `1.5px` bottom physical bevel) and enforce square single-key minimums (`min-w-basalt-5` for `sm`, `min-w-basalt-6` for `md`).

## 5. Standard Spacing Scale, Proximity & Visible-Edge Accounting

Three orthogonal spacing invariants apply across `packages/basalt`, `src/`, `src/templates/`, and `src/styles/landing.css`:

1. **4px-multiple tiering & outer-to-inner decrease**:
   - Canonical spacing ladder starts at `4px` (`4 · 8 · 12 · 16 · 24 · 32px`). Same-tier peers share one tier, and nesting strictly decreases (`outer >= section >= grid >= card >= inner`, e.g., `ContentIsland` `16/md:24/lg:32` → `ShowcasePage` `16/md:24` → card grid `16×16` → card body `16` → inner stack `12` → item `4–8`).
   - **Documented optical/micro-geometry exemptions (keep)**: `2px` (`--basalt-focus-offset`, `Meter` ticks, `Loader` pixel grid, `TableOfContentsItem` `-ms-basalt-space-xs` overlap), `6px` (`--basalt-space-row-y` / `menu-y` / `menu-inset` locking `34px` rows and `12 - 6 = 6px` concentric menus), capsule `:has()` optical insets (`5/7/10/14/18px`), and `SidebarHeader` `-2px/-6px` zero-jitter collapse anchors. Outside these exemptions, never use `basalt-space-xs` (`2px`), `basalt-space-md` (`6px`), or off-grid pixel values (`14/18/22px`).
2. **Proximity grouping (within-group < between-group, target >= 2:1)**:
   - Group related content before assigning gaps: compact title↔copy/hint `4px`, field/control group `8px`, heading↔content or list rows `12px`, card grids & modal/tab sections `16px`, page sections `24px`, top-level doc article sections `32px`.
   - Never flatten unrelated tiers to the same gap (e.g., `ResourceList` control bars vs table, `ComponentDocPage` `Installation` `h3+code` pairs, `DocToc` `h2` vs `h3`, `UiIndexPage` filter fields vs controls, `Accordion` open `8:16`, `Tabs` panel `16px`).
3. **Visible-edge accounting (`outer pad + inner pad + gap + margin + inward border - negative margin`)**:
   - Audit total visible whitespace, never single utilities. Eliminate:
     - **Double padding**: single-cell `DataTable` state `TableCell` sets `p-0`; empty cards use `<LayerCard.Empty>` instead of `<LayerCard.Body><Empty />`.
     - **Stacked `gap + margin`**: `DialogContent` / `AlertDialogContent` / `SheetContent` own `flex-col gap-basalt-layout` (`16px`) with no `mt-basalt-layout` on `MODAL_FOOTER_CLASS` or dialog field wrappers; `Empty` groups title+description (`4px`) without `6+8=14px` stacking; `VisitorLoginTemplate` and `landing.css` sections avoid `gap + margin-top` accumulation.
     - **Asymmetric edges**: `AppSidebar` partition `<Separator>` + following `<SidebarPartition>` stay symmetric (`12/12px`), `CommandSeparator` uses `-mx-basalt-menu-inset` (`-6px`) flush to panel edges, and `CodeBlock` copy buttons use `px-basalt-space-lg -me-basalt-space-lg` (`8/8/8px` symmetric).

## Verification

1. Run `bun run --cwd packages/basalt build` to regenerate `standalone.css`, then `bun run design:check` (0 violations; no raw `px/rem` on spacing/radius CSS rules outside `landing.css`).
2. Run `bun run test` (confirm `surface.test.ts`, `dimensions.test.ts`, `layer-card.test.tsx`, `kbd.test.tsx`, `avatar.test.tsx`, `upload-queue.test.tsx`, `tag-color-picker.test.tsx`).
3. Verify both Light and Dark modes on `https://basalt.dev.hexly.ai/` across Tailwind and standalone outputs.
