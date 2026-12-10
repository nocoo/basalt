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

## Invariants

- Design: `DESIGN.md` owns tokens, role spacing (2–8px controls vs 12–32px cards/layouts), disclosures, and neutral selection.
- Isolation: `DashboardLayout` uses `ShowcasePage`; `src/templates/` import only `@nocoo/basalt/*` + standalone CSS (see Routes doc).
- Sync: primitive/surface/template edits update `DevExamplesPage.tsx`, `TEMPLATE_MANIFEST`, `src/lib/routes.ts`, and `packages/basalt/ai/DESIGN.md`.
- Package: root is private; publish only `packages/basalt` (Tailwind + standalone CSS); ViewModels never import Views/DOM (`INTEGRATION.md`).
- Worker `theme-basalt` (`cloudflare.config.ts`): `notFoundHandling: "none"`, `runWorkerFirst: true` — app shell for `src/lib/routes.ts`, `.cloudflare/output/v1/workers/default/assets/404.html` else; keep `/api/live` version and `no-store`.
- Overrides: direct-dep `overrides` in `package.json` must use `$name` to prevent nested `EOVERRIDE` conflicts.
- Release: align root/`packages/basalt`, `src/lib/version.ts`, `CHANGELOG.md`; site CD runs on `main` (never local); npm is local 2FA (see Gates doc).

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml); `quality / Z1: Gate` required on `main`).

- `L2 Runtime`: `N/A` (Worker mocks `ASSETS` in L1); `L3 Integration`: `N/A` (static catalog/Worker, no storage boundary).
- `L1 Unit`: >=90% stmts/funcs/lines, >=85% branches on `src/{models,viewmodels,lib}` + `packages/basalt/src` (showcase Views excluded).
- `P1` blocks on Next.js SSR; cross-browser layouts and full showcase sweep run non-blocking in `.github/workflows/nightly.yml`.
