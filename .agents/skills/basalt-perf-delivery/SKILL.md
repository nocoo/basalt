---
name: basalt-perf-delivery
description: "Maintain Basalt runtime memo/rAF performance, tiered edge Cache-Control, Vite chunking, and catalog showcase dogfooding/preview discipline."
---

# Basalt Performance & Catalog Delivery

Upstream and site maintainer skill for runtime render/compositing hygiene in `packages/basalt` and edge caching, bundling, and catalog UX discipline in `basaltui.com` (`src/`, `worker/`, `public/`, `vite.config.ts`).

**Orthogonal boundary**: Owns React memoization, rAF throttling, hot-path caches, Worker `Cache-Control`, Rolldown chunking, preload/dead-asset hygiene, and showcase dogfooding/preview capture. Does not govern visual tokens (`basalt-geometry-craft`, `basalt-contrast-theming`), typography (`basalt-ink-typography`), or ARIA contracts (`basalt-a11y-semantics`).

## 1. Library Runtime & Compositing Hygiene

- **Memoize providers & hoist tooltips**: Wrap provider values in `useMemo` (`SidebarProvider`, `SitePaletteProvider`). Consolidate per-item `<TooltipProvider>` wrappers into one shell-level scope (`SidebarTooltipScope`) so sibling items share `skipDelayDuration` while standalone consumers stay safe.
- **Drag & scroll rAF scheduling**: On `SidebarResize`, set `data-resizing=""` on `[data-basalt-sidebar]` (suppressing `width` CSS transition via `[data-basalt-sidebar][data-resizing] { transition: none; }`) and throttle `pointermove` via `requestAnimationFrame`. Route `useNavOverflow` `onScroll` through its rAF `schedule()`. Animate overlay `Dock` via GPU `translate` rather than layout `width`.
- **Hot-path caches**: Memoize `new Set(selectedIds)` + decoupled filter/sort memos with Schwartzian sort-key caching in `DataTable`; cache `Intl.NumberFormat` at module scope in `chart.tsx`; hoist `parseIso` outside `DatePicker`'s 42-cell calendar loop.

## 2. Edge Caching, Bundling & Asset Hygiene (`basaltui.com`)

- **Tiered `Cache-Control`** (`src/lib/edge.ts` `withSecurityHeaders` + `public/_headers`):
  - Content-hashed `/assets/*`: `public, max-age=31536000, immutable`.
  - Unhashed static media/fonts (`/fonts/*`, `/landing/*`, `/logo-*`, `/favicon.*`, `/apple-touch-icon.png`, `/opengraph-image.png`): `public, max-age=604800, stale-while-revalidate=86400` — **never** `immutable`.
  - HTML & machine docs: `public, max-age=0, must-revalidate`; `/api/live`: `no-store`.
  - Non-prerendered Worker fallback routes strip `<!--landing:preload-->` and `<!--seo:body-->`.
- **Chunking & route isolation**: Group shared vendors via Rolldown `codeSplitting` (`react-runtime`, `router`, `lucide-icons`, `radix-ui`, `recharts`) in `vite.config.ts` and `scripts/catalog-page-status-build.ts`. Keep `landing.css` imported only in `LandingPage.tsx`, `dm-sans-latin.woff2` inside `<!--landing:preload-->`, and `TooltipProvider` off `/`. Use matte `Skeleton` `<Suspense>` fallbacks instead of plain `"Loading page…"` text.
- **Zero dead assets/deps**: Do not ship unreferenced prototype HTML in `public/` or unused packages in `package.json` (verify `rg -c '", "https' bun.lock` is `0`).

## 3. Catalog UX, Dogfooding & Preview Discipline

- **Dogfood official primitives**: Showcase pages must use Basalt's own components (`/forms` uses `Field`, `SensitiveInput`, `UploadQueue`), wire real local demo feedback on action buttons (no silent no-ops), and centralize copy feedback in `src/hooks/useClipboardFeedback.ts` (`try/catch`, 2s auto-reset, `role="status"`).
- **Navigation & `/ui` discoverability**: Default-expand only the active sidebar group (`scrollIntoView`), skip closed `CommandPalette` filtering/rendering when `!open`, keep `/ui` search expanded by default with below-fold `IntersectionObserver` lazy mounting + `content-visibility: auto`, separate copyable `Templates` from live `Showcases`, deduplicate `ComponentDocPage` hero vs `examples[0]`, and pass `compact` to mobile `DocToc`.
- **Landing previews**: Recapture `3200×2000` dark-mode template masters (`dashboard`, `banking`, `network`, `agent-workspace`) and run `python3 scripts/generate-responsive-images.py && bun run seo:generate` whenever shell/dashboard visuals change materially.

## Verification

1. Run `bun run check && bun run test && bun run build && bun run deploy:check`.
2. Verify `scripts/worker.test.ts`, `src/lib/landing-images.test.ts`, and `scripts/catalog-page-status-build.test.ts` pass.
