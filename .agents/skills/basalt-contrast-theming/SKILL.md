---
name: basalt-contrast-theming
description: "Maintain Basalt semantic ink vs solid-fill contrast roles, SC 1.4.11 control/meter contrast, AccentProvider dark derivation, and theme-color scoping."
---

# Basalt Contrast & Theming

Upstream maintainer skill for color token roles, WCAG AA contrast floors, accent derivation, and theme scoping in `packages/basalt` and `src/`. Authoritative token values live in `packages/basalt/src/styles/tokens.css` and `DESIGN.md`.

**Orthogonal boundary**: Owns semantic ink vs solid-fill token discipline, non-text control/meter contrast, `AccentProvider` derivation/injection, `ThemeProvider` `theme-color` syncing, and `ThemeStudio` export scoping. Does not govern box shapes/radii (`basalt-geometry-craft`), icon strokes/typography (`basalt-ink-typography`), motion (`basalt-tactile-motion`), or ARIA/DOM semantics (`basalt-a11y-semantics`).

## 1. Semantic Ink vs Solid-Fill Discipline

- **Never use solid-fill tokens as text/icon ink**: `text-basalt-danger-solid`, `text-basalt-success-solid`, `text-basalt-warning-solid`, and `text-basalt-info-solid` fail WCAG AA on dark surfaces (2.99–3.87:1). Use ink tokens (`text-basalt-danger`, `text-basalt-success`, `text-basalt-warning`, `text-basalt-info`, `>= 5.18:1` across all surfaces). Enforced statically by `solid-ink-token` in `scripts/design-audit.ts` (`text-basalt-on-solid` and `*-solid-foreground` are valid white-on-solid inks).
- **Never reuse candy chart fills for prose or code**: `models/code.ts` consumes dedicated syntax ink tokens `--basalt-code-string` and `--basalt-code-number` (`>= 4.5:1` on light `#fff` and dark surfaces), never `--basalt-chart-*`.
- **Keep foreground on primary opaque**: Never apply opacity modifiers (`/75`, `/60`) to `text-basalt-primary-foreground` on `bg-basalt-primary` (`LoginBadge` header metadata); differentiate hierarchy via size, weight, and tracking.
- **Thin accent indicators & inline code**: Use `--basalt-link` (`8.21:1` dark) rather than `--basalt-primary` (`3.49:1` dark) for active `Tabs` underlines and `TableOfContents` borders. Inline `<Code>` uses `bg-basalt-well` + `basalt-ui` so it stays visible on L2 cards.

## 2. Three-Tier Control Boundaries, Single-Ring Field Focus & Meter Fills

- **Three-tier border roles**:
  - `--basalt-border`: soft structural dividers and cards ONLY (never override interactive controls with `border-basalt-border`).
  - `--basalt-input` / `--basalt-input-hover`: refined translucent control borders (`0 0% 10% / 0.22` light, `0 0% 93% / 0.20` dark; hover `0.34` / `0.32`) shared across `CONTROL_SURFACE_CLASS`, `Button` (`secondary`/`outline`), and `Toggle` (`outline`), automatically promoted to `>= 3:1` (`0 0% 54%` / `0 0% 45%`) under `@media (prefers-contrast: more)`.
  - `--basalt-track-border`: dedicated high-contrast boundary (`0 0% 54%` light / `0 0% 45%` dark, `>= 3:1`) reserved for tiny textless micro-controls (`Checkbox`, `Radio`, unchecked `Switch`, `Slider` track).
- **Dynamic single-ring field focus**: Text fields and field triggers (`Input`, `Textarea`, `InputGroup`, `SelectTrigger`, `Combobox`, `DatePicker`, `MultiSelect`) use `.basalt-field-focus` (`border-color: hsl(var(--basalt-ring))` + `3px` halo in `hsl(var(--basalt-ring) / 0.18)`), strictly tracking the active theme accent (never hardcoded colors) and falling back to `2px solid Highlight` under `forced-colors`.
- **Dark-mode meter & progress fills**: `Meter`, `Progress`, `Slider` range, and `UploadQueue` progress consume `--basalt-meter-fill-{default,success,warning,danger}` so fills maintain `>= 3:1` contrast against `--basalt-well` tracks in both themes.

## 3. Accent Derivation, Theme Sync & Scoped Exports

- **`AccentProvider` (`providers/accent.tsx`)**:
  - Enforce `>= 3.05:1` contrast against `DARK_SURFACES_RGB` in `deriveAccentTokens` (lifting lightness or switching to dark foreground so `indigo` and dark custom swatches never disappear).
  - Detect dark mode via both `.dark` and `[data-mode="dark"]` (`attributeFilter: ["class", "data-mode"]`).
  - Inject rules via a managed `<style data-basalt-accent>` element scoped to `:root, .light, [data-mode="light"]` and `.dark, [data-mode="dark"]` (never inline `documentElement.style` that clobbers scoped subtrees), cleaning up on unmount or `applyToDocument={false}`.
  - Pair with the XSS-safe pre-paint `#basalt-accent-preload` script in `index.html` (syncing its SHA-256 hash in `src/lib/edge.ts` and `public/_headers`) and remove `#basalt-accent-preload` on mount in `SitePaletteProvider`.
- **`ThemeProvider` (`providers/theme.tsx`)**: Sync `<meta name="theme-color">` to exact `--basalt-background` (`#f2f2f2` / `#131313`) on theme changes, but skip any `<meta>` marked `data-basalt-theme-color-lock="true"` (used by dark-only routes like `LandingPage`). Demo/preview toggles (e.g. `HomeGrid`) must pass `persist={false} applyToDocument={false}`.
- **`ThemeStudio` (`src/models/theme-studio.ts`)**: Emit light overrides under `:root, .light, [data-mode="light"]`, and never strip dark `--basalt-primary-foreground` when light emits a non-white override. Keep `src/index.css` `@custom-variant dark` aligned with `[data-mode="dark"]`.

## Verification

1. Run `bun run --cwd packages/basalt build:css && bun run design:check` (0 `solid-ink-token` violations).
2. Run `bun test packages/basalt/src/providers/ packages/basalt/src/styles/ src/test/models/theme-studio.test.ts src/test/pages/LandingPage.test.tsx`.
3. Verify light and dark modes on `https://basalt.dev.hexly.ai/palette`, `/ui/meter`, `/ui/button`, `/ui/login-badge`, and `/forms`.
