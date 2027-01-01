---
name: basalt-ink-typography
description: "Maintain Basalt optical icon stroke scaling, tabular numeral discipline, and balance/pretty text wrapping."
---

# Basalt Ink & Typography

Upstream maintainer skill for glyph stroke weight, numeral alignment, and line-breaking craft in `packages/basalt` and the catalog (`src/`). Canonical font sizes and line boxes live in `DESIGN.md`.

**Orthogonal boundary**: Owns SVG icon stroke scaling, numeral metrics (`tabular-nums`), optical sizing, and text wrapping (`text-balance` / `text-pretty`). Does not govern box shapes/radii/borders (`basalt-geometry-craft`) or animations/press physics/touch hit-targets (`basalt-tactile-motion`).

## 1. SF Symbols Optical Icon Stroke Scaling

Lucide icons use a `24×24` viewBox, so a fixed `stroke-width: 1.5` renders too thin (`0.75px`) at `12px` and too heavy (`1.5px`) at `24px`.

- Compensate default Lucide strokes (`svg.lucide[stroke-width="2"]`) in `packages/basalt/src/styles/base.css` using tokens from `tokens.css`:

  | Icon tier | Size utility / context | Token | Stroke width | Physical weight |
  | --- | --- | --- | --- | --- |
  | Small | `size-basalt-icon-sm`, `.basalt-capsule > svg` (`12px`) | `--basalt-icon-stroke-sm` | `1.85` | `0.93px` |
  | Standard | `size-basalt-icon`, `.basalt-action > svg`, `.basalt-capsule-segment > svg` (`14px`) | `--basalt-icon-stroke-md` | `1.65` | `0.96px` |
  | Large | `size-basalt-icon-lg`, `.basalt-action-lg > svg`, `.basalt-action-icon > svg`, `.basalt-action-tile > svg` (`16px`) | `--basalt-icon-stroke-lg` | `1.5` | `1.00px` |
  | Display | `size-basalt-icon-display` (`24px`) | `--basalt-icon-stroke-display` | `1.25` | `1.25px` |

- Always scope selectors to `svg.lucide[stroke-width="2"]` so explicit semantic overrides (such as `Checkbox` `strokeWidth={2.25}`) are never clobbered.
- Never add redundant per-call `strokeWidth={1.5}` props in component JSX.

## 2. Tabular Numeral Discipline

- Apply `tabular-nums` to every numeric cell, KPI, counter, progress/meter readout, shortcut badge (`Kbd`), pagination button, and calendar day grid (`DatePicker` day buttons) so values align vertically and never jitter during live updates.
- Preserve `font-variant-ligatures: none` on `code`, `kbd`, `samp`, and `pre` in both `base.css` and `standalone.css`.

## 3. Optical Wrapping & Sizing

- Keep `font-optical-sizing: auto` on `.basalt-ui` in `base.css`.
- Apply `text-balance` (`text-wrap: balance`) to multi-word titles and headings (`PageHeader` `h1`, `MODAL_TITLE_CLASS`, `LayerCard.Title`, `Empty` title, `.landing h1/h2`) to prevent awkward single-word orphan lines.
- Apply `text-pretty` (`text-wrap: pretty`) to supporting descriptions and editorial copy (`PageHeader` description, `MODAL_DESCRIPTION_CLASS`, `LayerCard.Description`, `Empty` description, `.landing` lede/intro paragraphs).
- Respect the seven canonical font tiers (`text-basalt-xs` through `text-basalt-3xl`) and integer line boxes without responsive font-size overrides.

## Verification

1. Run `bun run --cwd packages/basalt build && bun run design:check` (confirm zero `type-token` violations).
2. Run `bun run test` (confirm `dimensions.test.ts`, `surface.test.ts`, `standalone.test.ts`, `kbd.test.tsx`, `date-picker.test.tsx`).
3. Inspect small (`12px`), standard (`14px`), large (`16px`), and display (`24px`) icons plus `DatePicker` and `PageHeader` wrapping on `https://basalt.dev.hexly.ai/`.
