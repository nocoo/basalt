# Basalt

Matte React design system & catalog (`https://basaltui.com`, `@nocoo/basalt`; Worker `theme-basalt` + `packages/basalt`).
Docs: [README](README.md) · [DESIGN](DESIGN.md) · [INTEGRATION](INTEGRATION.md) · [Routes](docs/06-route-surfaces-and-harness.md) · [Gates & Release](docs/07-quality-gates-and-release.md) · [Retrospective](Retrospective.md)

`docs/01`–`05` are historical plans/audits, not current truth.

## Commands & Pitfalls

- Dev: `bun run dev` (`https://basalt.dev.hexly.ai`, `127.0.0.1:7003`); no prod secrets.
- Build order: build `packages/basalt` before `consumer:docs`; run `bun run catalog-api:generate` after edits.
- Shared `.cloudflare/output`: `bun run build` and `test:showcase` write `.cloudflare/output/v1/workers/default/`; never run concurrently.
- Cloudflare CLI (`cf@1.0.0`): config lives in `cloudflare.config.ts`; run `bun run cf:typegen` (`cf workers types` → `.cloudflare/types/index.d.ts`), `bun run build` (Vite + `@cloudflare/vite-plugin@2.0.0` under Node.js → `.cloudflare/output/v1/workers/default/` + prerendered HTML/MD), and `bun run deploy:check` (`cf deploy --prebuilt --dry-run`). Do not run `cf build` directly at workspace root (use `bun run build`).
- Extra gates: `design:check`/`test:browser` run in `L4`; `consumer:next` needs network; `test:layouts` needs WebKit.
- Release gates: `bun run package:prepublish` checks pack/consumers/E2E; `bun run release` aligns versions/changelog.
- Bun 1.5 toolchain: `bun run check` (`bun fmt --check --no-script && bun lint --no-script --max-warnings=0 && bun check --no-script -b`); `bun test --parallel --coverage` runs L1 without 4 Vitest shards (keep `typescript` `7.0.2` for `packages/basalt` `tsc` `.d.ts` emit and `types:check`, and `typescript-api` `5.9.3` for AST scripts; keep DOM test deps for component tests).
- Formatter/linter gaps vs Biome: `[fmt].ignorePatterns` excludes `index.html` (`_headers` CSP `sha256-` inline scripts), `public/**/*.html` (inline `<script>`), `src/pages/ui/generated/**` (deterministic generated tables), `packages/basalt/src/styles/standalone.css`, and docs/config/YAML/lockfiles; `bun lint` lacks `css/*`, `html/*`, `performance/noDelete`, and `security.noSecrets` (covered by G1 `gitleaks`), and disables `typescript/no-empty-object-type` to match Biome and preserve public `.d.ts` interfaces.
- Hooks: zero-dep `.githooks/pre-commit` (`bun fmt --staged --no-script`, `bun lint --staged --no-script --max-warnings=0`, index snapshot `bun check --no-script -b`, `S3` workflow lint when workflows staged, `gitleaks git --staged --no-banner --redact` if installed) + preserved `.githooks/pre-push` (`core.hooksPath = .githooks`).

## Invariants

- Design: `DESIGN.md` owns tokens, role spacing (2–8px controls vs 12–32px cards/layouts), disclosures, and neutral selection.
- Isolation: `DashboardLayout` uses `ShowcasePage`; `src/templates/` import only `@nocoo/basalt/*` + standalone CSS (see Routes doc).
- Sync: primitive/surface/template edits update `DevExamplesPage.tsx`, `TEMPLATE_MANIFEST`, `src/lib/routes.ts`, and `packages/basalt/ai/DESIGN.md`.
- Package: root is private; publish only `packages/basalt` (Tailwind + standalone CSS); ViewModels never import Views/DOM (`INTEGRATION.md`).
- Worker `theme-basalt` (`cloudflare.config.ts`): `notFoundHandling: "none"`, `runWorkerFirst: ["/*", "!/live.json", "!/api/live"]` — static `/live.json` liveness (per `system1-live`, `no-store`/`noindex`) and legacy `/api/live` `301 -> /live.json` (`public/_redirects`) served directly from Static Assets, app shell for `src/lib/routes.ts`, `.cloudflare/output/v1/workers/default/assets/404.html` else.
- Overrides: direct-dep `overrides` in `package.json` must use `$name` to prevent nested `EOVERRIDE` conflicts.
- Release: align root/`packages/basalt`, `src/lib/version.ts`, `CHANGELOG.md`; site CD runs on `main` (never local); npm is local 2FA (see Gates doc).

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml); `quality / Z1: Gate` required on `main`).

- `L2 Runtime`: `N/A` (Worker mocks `ASSETS` in L1); `L3 Integration`: `N/A` (static catalog/Worker, no storage boundary).
- `L1 Unit`: >=90% aggregate lines & functions via `base-ci` `bun-test` (`lcov_gate.ts`; Bun LCOV lacks `BRF/BRH` branch records; `source-globs` cover `src/{models,viewmodels,lib}` + `packages/basalt/src`, showcase Views excluded).
- `P1` blocks on Next.js SSR; cross-browser layouts and full showcase sweep run non-blocking in `.github/workflows/nightly.yml`.

## Skills

- `basalt-geometry-craft` ([SKILL.md](.agents/skills/basalt-geometry-craft/SKILL.md)): corners, nesting, capsules, hairlines, `Kbd`, 4px spacing/proximity/visible-edge.
- `basalt-ink-typography` ([SKILL.md](.agents/skills/basalt-ink-typography/SKILL.md)): icon optical strokes, `tabular-nums`, text wrap.
- `basalt-tactile-motion` ([SKILL.md](.agents/skills/basalt-tactile-motion/SKILL.md)): press physics, overlays, scroll fades, touch targets.
- `basalt-contrast-theming` ([SKILL.md](.agents/skills/basalt-contrast-theming/SKILL.md)): ink vs solid fills, SC 1.4.11 borders/meters, dark accent, theme-color lock.
- `basalt-a11y-semantics` ([SKILL.md](.agents/skills/basalt-a11y-semantics/SKILL.md)): ARIA roles, single `<h1>`, Label-in-Name, forced-colors, `LinkProvider`, RTL/reflow.
- `basalt-perf-delivery` ([SKILL.md](.agents/skills/basalt-perf-delivery/SKILL.md)): memo/rAF/caches, edge `Cache-Control`, chunking, showcase dogfooding & previews.
