---
name: basalt-tactile-motion
description: "Maintain Basalt tactile press physics, directional overlays, scroll edge masks, and coarse-pointer touch targets."
---

# Basalt Tactile Motion & Ergonomics

Upstream maintainer skill for press physics, overlay motion, scroll edge cues, and touch input ergonomics in `packages/basalt` and the catalog (`src/`). Motion tokens live in `packages/basalt/src/styles/tokens.css`.

**Orthogonal boundary**: Owns time-domain motion, `:active` transforms, directional overlay keyframes, scroll-driven edge masks, coarse-pointer hit-target expansion, and reduced-motion fallbacks. Does not govern static radii/nesting/hairlines (`basalt-geometry-craft`) or icon stroke weights/typography (`basalt-ink-typography`).

## 1. Tactile Press Detents

- **Buttons (`button.tsx`)**: All five interactive surface variants (`default`, `secondary`, `destructive`, `outline`, `ghost`) share a bounded transition (`transition-[color,background-color,border-color,transform]`) and inward press detent (`active:scale-[0.975] motion-reduce:active:scale-100`). Leave `variant="link"` unscaled. Never use `transition-all`.
- **Switch (`switch.tsx` + `tokens.css`)**: Drive thumb press physics from `.basalt-switch:active:not(:disabled) .basalt-switch-thumb` (never `:active` on a `pointer-events-none` thumb). Transition thumb `transform` with `--basalt-motion-spring` and `width` with `--basalt-motion-press`; on press, elongate horizontally (`--basalt-switch-stretch-sm/md`) and anchor the checked right edge via `--basalt-switch-shift-sm/md`.
- **Slider (`slider.tsx`)**: Render `SliderPrimitive.Thumb` with `shadow-basalt-knob` alone (no duplicate `border`), paired with `hover:scale-110 active:scale-95`.

## 2. Directional Overlays & Sliding Indicators

- **Anchored `.basalt-floating` panels**: Map Radix `data-side="top|bottom|left|right"` to `--basalt-floating-x` / `--basalt-floating-y` (`±--basalt-floating-offset`, `4px`) and animate with CSS individual `translate` + `scale: 0.96` so it never collides with Popper's `transform`. Keep exit faster than enter (`130ms` vs `180ms`).
- **Sliding indicators (`tabs.tsx`)**: Cap the `Tabs` underline with `rounded-basalt-full` and align across the bottom hairline (`-mt-px`) without mutating `measureTabUnderline` pixel coordinates.

## 3. Scroll-Driven Horizontal Edge Fade Masks

- Apply `.basalt-scroll-fade-x` to horizontally scrollable viewports (`SegmentControl` viewport, horizontal `ScrollArea`).
- Use `@property --basalt-fade-start` / `--basalt-fade-end` (default `0px`) driven by `@keyframes basalt-scroll-fade-x` under `@supports (animation-timeline: scroll())` with `animation-timeline: scroll(x self)`. Non-overflowing containers keep `0px` masks (zero fade); overflowing containers fade only on scrollable edges with zero JS.

## 4. Touch Ergonomics & Reduced Motion

- Keep `touch-action: manipulation` on interactive controls and `-webkit-tap-highlight-color: transparent` on `.basalt-ui` in `base.css`.
- Apply `.basalt-touch-target` (`:where(.basalt-touch-target) { position: relative; }` so it never clobbers `absolute` close buttons) to compact controls (`Checkbox`, `Radio`, `Switch`, `Slider` thumb, `FilterChip` dismiss `×`, `MODAL_CLOSE_BUTTON_CLASS`). Under `@media (pointer: coarse)`, its centered `::before` expands hit area to `var(--basalt-size-touch)` (`44px`) with zero desktop layout impact.
- Every keyframe, press scale, and thumb stretch must have an explicit `@media (prefers-reduced-motion: reduce)` / `motion-reduce:*` no-motion fallback.

## Verification

1. Run `bun run --cwd packages/basalt build && bun run design:check` (zero raw `ms` literals in CSS rules; no `transition-all`).
2. Run `bun run test` (confirm `button.test.tsx`, `switch.test.tsx`, `slider.test.tsx`, `tabs.test.tsx`, `surface.test.ts`, `standalone.test.ts`).
3. Interactively test Button press detent, Switch stretch, `data-side` Popover/DatePicker entrance, and overflowing `SegmentControl` fade on `https://basalt.dev.hexly.ai/`.
