---
name: basalt-geometry-craft
description: "Maintain Basalt continuous corners, concentric nesting, capsule optical padding, media hairlines, and Kbd form."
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
- **Specular rims & `Kbd` form**: Keep light and dark top specular highlights paired on `--basalt-shadow-control` and `--basalt-shadow-card`. `Kbd` keycaps consume `--shadow-basalt-kbd` (top highlight + `1.5px` bottom physical bevel) and enforce square single-key minimums (`min-w-basalt-5` for `sm`, `min-w-basalt-6` for `md`).

## Verification

1. Run `bun run --cwd packages/basalt build` to regenerate `standalone.css`, then `bun run design:check` (0 violations; no raw `px/rem` on spacing/radius CSS rules outside `landing.css`).
2. Run `bun run test` (confirm `surface.test.ts`, `dimensions.test.ts`, `layer-card.test.tsx`, `kbd.test.tsx`, `avatar.test.tsx`, `upload-queue.test.tsx`, `tag-color-picker.test.tsx`).
3. Verify both Light and Dark modes on `https://basalt.dev.hexly.ai/` across Tailwind and standalone outputs.
