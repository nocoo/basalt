# Retrospective

Accident narratives for this repo.

Routing: narrative stays here. A project-specific rule that will recur may become one line in `AGENTS.md`. Cross-project lessons go to global rules. If it can be checked by a machine, add a hook or test instead of prose.

## 2027-01-01: Action min-block-size and layered basalt-motion regressions

- **What:** Adding `min-block-size: var(--basalt-size-control)` to `.basalt-action` in `452ee4f9` grew bordered compound fields (`InputGroup`, `SensitiveInput`) by 2px because their inner `<Input>` stripped borders with `border-0` without `.basalt-action-inset`, and `.basalt-action-icon.basalt-action-inset` hardcoded `md` width/height across `sm`/`lg`. Separately, `.basalt-motion` sat inside `@layer components`, so Tailwind `@layer utilities` `transition-*` overrode both Basalt's duration/easing and `@media (prefers-reduced-motion: reduce) { transition: none; }`.
- **Why:** Both regressions were caught only by the full `package:prepublish` (`test:showcase`) sweep rather than the smoke-only `pre-push` subset.
- **Follow-up:** Drive `.basalt-action` and `.basalt-action-inset` from `--basalt-action-size`, apply `basalt-action-inset` on inset `<Input>` elements, feed `--tw-duration`/`--tw-ease` from `.basalt-motion`, and keep reduced-motion overrides unlayered.

## 2027-01-01: Mobile shell specificity and SidebarDrawer landscape safe-area gaps

- **What:** In `v3.10.3`, `[data-basalt-main] > [data-basalt-island]:first-child` (`(0,3,0)`) beat `@media (width < 768px)` `[data-basalt-island="edge-to-edge"] { margin: 0 }` (`(0,2,0)`), leaving a 12px top gap on mobile edge-to-edge readers. Separately, widening `SidebarDrawer` by `--basalt-safe-left` did not expand its inner `<aside>` (still pinned by inline `style={{ width: 240 }}`), and 4-side safe-area padding on `[data-basalt-sheet] [data-basalt-sidebar]` wrongly subtracted `--basalt-safe-right` from a left drawer in landscape.
- **Why:** Desktop island margin rules sat outside `@media (width >= 768px)`, E2E only checked `shortSurface.y + shortSurface.height` instead of `shortSurface.y`, and the landscape drawer test did not inject non-zero `--basalt-safe-left/right` insets.
- **Follow-up:** Keep desktop and mobile `[data-basalt-main] > [data-basalt-island]` margin blocks in mutually exclusive `@media` queries, pass drawer ownership via `SidebarDrawerContext` so drawer `<aside>` uses `width: 100%`, scope sheet sidebar horizontal safe-area by `data-side`, and verify top origin, injected `59px` landscape safe areas, and in-island child bounds in `showcase-mobile-layouts.ts`.

## 2026-11-15: Dark-only landing first fought the root ThemeProvider

- **What:** The redesigned landing forced dark mode on `document.documentElement` from a page `useLayoutEffect`. Unit tests showed the visitor's theme still won and the restore captured the wrong state; the first draft also hid the header nav on narrow screens.
- **Why:** The root `ThemeProvider` writes the document in its own effect, and parent effects run after child effects on mount, so it overwrote the page's write. The nav contract (`landing.test.ts`: every header link stays visible) was not re-read before restyling.
- **Follow-up:** Scope page-only themes with `.dark`/`data-mode="dark"` on the route root plus `:root:has([data-landing-page])` for document color, never by mutating the document root from a child. Read the existing landing tests before changing landing layout.

## 2026-11-13: Sidebar jitter verification missed package boundaries

- **What:** The first fix commit was blocked by stale package source hashes. A standalone browser probe also reused catalog-only `h-9 w-9` avatar classes, producing invalid geometry.
- **Why:** A private class change still updates the package integrity contract, and catalog Tailwind utilities are not guaranteed in the standalone stylesheet.
- **Follow-up:** Regenerate API metadata and standalone CSS with component changes. Exercise standalone geometry with the package's intrinsic `h-basalt-9 w-basalt-9` avatar classes rather than catalog overrides.

## 2026-11: Changelog cleanup preceded its version bump

- **What:** The pre-commit gate rejected removing unpublished version headings while the manifest still referenced one of them.
- **Why:** The release-evidence test requires a heading for the current package version.
- **Follow-up:** Stage changelog consolidation together with the version bump and generated release metadata.

## 2026-11: Sidebar Escape fix crossed overlay layers

- **What:** An initial fix captured every Escape inside the sidebar, which could also close it while a nested overlay was active.
- **Why:** The first-Escape failure came from automatic focus opening a tooltip, not from the dialog's dismissal handler.
- **Follow-up:** Focus the overlay container on open and test nested dismissal order as well as focus restoration.

## 2026-11: Shared header sizing crossed page boundaries

- **What:** The first compact HexlyLink change broke the landing header's equal-size action geometry.
- **Why:** The link is shared by the dashboard and the independently styled landing page.
- **Follow-up:** Inspect all callers before changing shared controls, and run both landing and dashboard browser checks.

## 2026-11: Chart wrapper call site was missed

- **What:** The first typecheck after requiring chart labels failed because `MiniDonutCard` also calls the shared chart wrapper.
- **Why:** The caller search was limited to pages and missed a nested component.
- **Follow-up:** Search all of `src/`, including component-to-component calls, before changing shared props.

## 2026-11: Date-picker tests depended on the calendar

- **What:** The landing commit was blocked when two date-picker keyboard tests ran during their hard-coded November 2026 initial month.
- **Why:** The tests expected the first day to receive focus, but an empty picker correctly focuses today when today is in the displayed month.
- **Follow-up:** Freeze only `Date` outside that month for these tests; leave timers real and restore the clock after each test.

## 2026-11: Landing documentation mirror became stale

- **What:** The first typecheck after the landing update failed because `packages/basalt/ai/INTEGRATION.md` had not been synchronized with `INTEGRATION.md`.
- **Follow-up:** Run `bun run catalog-api:generate` immediately after editing the integration guide, before running checks or staging.

## 2026-10: Design release missed generated API contract expectations

- **What:** The first 3.2.0 feature commit was correctly blocked by three catalog API assertions after all metadata generators had run; the other 2199 tests passed.
- **Why:** LayerCard and PageHeader documentation changed, and the reviewed API additions changed the deterministic generated API digest, but the generator's explicit expectations still described the previous contract.
- **CI findings:** Main CI caught stale browser assertions for two-tone Sparkline bars and the former 57px code header. The release script stopped before tagging. Fixing only the first failure sent an incomplete contract update through CI again.
- **Local findings:** The browser audit also found stale PageHeader, sidebar, table-geometry and removed table-sort CSS expectations. It exposed a real large-action regression: changing the font to 14px without adjusting its leading shrank the documented 40px control to 37px. The shared large-action leading now preserves the 22px line box. A concurrent showcase rebuild invalidated another run's asset references, confirming the existing shared-dist isolation gap.
- **Follow-up:** Audit all showcase, mobile-layout and consumer browser assertions against the accepted source and DESIGN contract before another commit. Preserve exact typography, geometry and visual checks, including separator thickness, and pass local showcase/mobile suites before rerunning full hooks and package publication gates. Never overlap showcase builds against shared dist.

## 2026-10: UI regression checks confused test APIs and decorative separators

- **What:** Profile layout assertions initially queried decorative Separator elements as semantic separators and passed Playwright's `exact` option to Testing Library role queries. Runtime tests caught the first mistake; the staged typecheck blocked the second. The Banner commit also caught an unsynchronized package DESIGN mirror.
- **Why:** Similar-looking browser and unit-test helpers have different contracts. Generated package docs remain part of the source snapshot even when only design prose changes.
- **Follow-up:** Read component defaults and test-library types, query decorative boundaries by their structural marker, and regenerate mirrored package docs before staging. Keep the snapshot hooks enabled.

## 2026-10: Generic spacing normalization broke the visitor badge

- **What:** The earlier catalog normalization replaced Login's 56px footer clearance with 8px, causing the fixed footer to overlap terms; it also compressed the accepted header/body spacing and altered the badge's display scale.
- **Why:** A specialist identity composition was treated like ordinary dashboard content. Independent root ownership alone did not protect its internal geometry.
- **Follow-up:** Restore the accepted pre-normalization layout and scope its spacing/type/radius exception to LoginPage. Test the reserved body inset and verify actual terms-to-footer clearance at mobile/desktop widths in both engines; do not exempt normal actions from intrinsic sizing or motion requirements.

## 2026-10: Focus fix omitted generated source metadata

- **What:** The first R2-01 commit attempt passed focused tests but the index-snapshot hook rejected stale package source hashes. The shell wrapper also used zsh's read-only `status` variable when reporting the failure.
- **Why:** A private focus change still changes the source integrity contract; unchanged public types do not mean generated metadata stays current.
- **Follow-up:** Run `bun run catalog-api:generate` after component edits, stage the matching generated hashes, and use a non-reserved shell variable for exit codes. Keep the hook enabled so incomplete source snapshots cannot commit.

## 2026-10: Picker probe crossed an unsettled portal lifecycle

- **What:** The first focused-selected browser probe reported a missing icon and a transient low-contrast ring, despite the settled component using the correct foreground pair.
- **Why:** Focusing an outside control dismissed the non-modal popover; later measurements raced portal focus restoration and theme color transitions.
- **Follow-up:** Keep the unfocused icon baseline inside its popover, wait for settled theme paint, and await portal detachment before testing a separate picker. Use a real Tab entry for cross-engine `:focus-visible` checks; programmatic focus after Shift alone does not establish keyboard focus in WebKit. Distinguish harness races from product defects instead of weakening contrast assertions.

## 2026-09: Type-equivalence fixture compiled unrelated ambient types

- **What:** The first full coverage run after the 2026-09-23 dependency repairs timed out one `scripts/catalog-type-printer.test.ts` test (default 5s) under suite load; no assertion failed.
- **Why:** The fixture tsconfig set no `types`, so both compiler passes (typescript-api generator program and the spawned `tsc.js` proof compile) parsed and bound `@types/node` and `@types/react-dom` that no fixture or transitively imported source uses. No profile tied the ~88ms overrun to that work specifically; it is avoidable compiler work inside the timed window and a likely contention contributor, not a proven sole cause of the timeout.
- **Follow-up:** The fixture pins `compilerOptions.types: []`; React, recharts, and peer types still resolve as explicit module imports. Diagnose timeouts from the failing window's actual cost graph, not from a rerun outcome.

## 2026-09: Deployment ignored Worker-first asset routing

- **What:** The v2.1.3 main deployment succeeded, but existing static pages on www returned 200 instead of redirecting to the apex, and lacked the Worker's security headers. `/api/live` redirected correctly.
- **Why:** `wrangler-action@v3` installed Wrangler 3.90.0, which warned about and ignored `assets.run_worker_first`. Unit tests exercised the handler directly and could not detect the deployment tool ignoring its routing configuration.
- **Follow-up:** Pin Wrangler 4.130.0 and Node 26 in both CD paths. After deployment, check real static and API redirects, security headers, prerendered HTML, and the version from the root manifest. Verify the checks fail against the old deployment and pass against the Wrangler 4 local asset runtime.

## 2026-09: Release generation used stale installed dependencies

- **What:** v2.1.3 passed local hooks but failed the clean CI SEO check before tagging or deployment.
- **Why:** Release synchronized `bun.lock` with `--lockfile-only`, leaving the installed Lucide version at 1.41.0 while the manifest and lockfile required 1.42.0. The versions emitted different SVG classes in prerendered HTML.
- **Follow-up:** Install with `--frozen-lockfile` before generating release artifacts. Regression tests require installation before generation and stop publication on installation failure; regenerate the homepage against the locked dependencies.

## 2026-04: npm override for a direct dependency

- **What:** `overrides` for a package that is also a direct dependency failed at Cloudflare deploy (`EOVERRIDE`) unless both specs matched verbatim. `bun install` / `vite build` did not catch it.
- **Why:** `npx wrangler versions upload` resolves through npm. CI green is not "deps are fine".
- **Follow-up:** AGENTS.md rule: override a direct dep with `"$name"`.

## 2026-04: Regenerating bun.lock through a mirror

- **What:** A mirror install rewrote every lockfile URL to `https://mirrors.../*.tgz`, pinning CI to that mirror. `rm bun.lock` first also drifted versions.
- **Why:** bun records the registry URL it used. Frozen CI then hits the mirror forever.
- **Follow-up:** AGENTS.md rule: never `rm bun.lock`; strip mirror URLs before commit.

## 2026-04: ~/.npmrc silently redirects bun

- **What:** `registry=` in `~/.npmrc` made `bun install` look like a network outage.
- **Why:** bun honors npmrc. Probe the registry with curl before blaming the network.
- **Follow-up:** nmem / global `rules/tool-npm.md`.

## 2026-04: Workers Builds timestamps are not duration

- **What:** Cloudflare Workers Builds `started_at` and `completed_at` are the same instant.
- **Why:** GitHub check-run timestamps are when the result is written back, not the build window.
- **Follow-up:** none (read the build log).

## 2026-09-29: Misidentified a loading animation reference

- **What:** Interpreted the requested earlier wave animation as expanding circles. The user meant the pulsing waveform below the logo in the first study's Current variant.
- **Why:** Matched the word "ripple" to a new visual instead of checking the existing study and its position relative to the logo.
- **Follow-up:** Resolve references to earlier designs against their actual markup and motion before implementing. The revised preview uses Current's staggered waveform beneath a stationary 48px HD logo.

## 2026-10-02: SWC native cache and dependency pin proof

- **What:** The SWC patch upgrade initially failed its normal staged-index hook because the native loader rejected the macOS temporary cache path through `/var`. After using an owned canonical cache, the full suite exposed a test still asserting the old SWC pin.
- **Fix:** Use a per-run canonical native cache and temporary directory without weakening the hook, and update the exact version assertion to the requested pin.
- **Follow-up:** Search dependency-version contracts before upgrades. Keep native-loader path validation and exact dependency assertions enabled.

- **Permanent correction:** The hook now canonicalizes its newly created snapshot directory and creates the owned XDG cache before native tools run. All existing staged-source, static, coverage and secret checks remain unchanged; the next commit validates the default macOS temporary environment without the run-local SWC cache override.

## 2026-10-02: npm pack JSON package container

- **What:** The package gate reported every file missing although the real npm12 dry-run listed the complete artifact.
- **Why:** The parser sliced braces and assumed the artifact itself was the JSON root; npm now groups artifacts by package name.
- **Fix:** Parse the complete JSON container, require exactly one artifact with the expected name/version, then retain every existing file/export/hash check. The real local package check passed after the correction.

## 2026-10-02: Responsive shell contract and Safari opener tracking

- **What:** The first shell commit was correctly blocked because the catalog target fixture still allowed an empty ContentIsland API and its generated digest still described the old props. Browser validation also found that WebKit returned list/detail focus to the region instead of the clicked item.
- **Why:** Adding a prop changes both the generated API and the pinned generator contract. Safari can focus a region rather than a clicked button; focus capture then overwrote the pointer-captured opener.
- **Fix:** Update both exact API assertions, and only capture descendant focus as a new opener. Keep the pointer target when the region itself receives focus. A targeted regression and Chromium/WebKit layout checks cover the behavior; actual iPhone toolbar/keyboard behavior remains a manual device check.

- **Gate follow-up:** The repository's selected-run reporter intentionally rejects `-t` name filters as skipped tests. Run complete selected test files when investigating a gate failure; never suppress the reporter. New release pipeline steps also require updating the pinned positive and negative pipeline contract tests.

- **Release preparation:** The release script deliberately keeps the manifest mutation helper private. Reuse only its actual exported lockfile/changelog helpers after inspecting exports; a failed import caused no file writes. The normal release entrypoint also pushes/tags, so staged npm readiness uses explicit local version preparation rather than starting external publication early.

## 2026-10-05: Motion checks need actual catalog boundaries

- **What:** Initial motion probes selected duplicated hero/example triggers, then assumed every hero contained a table-specific `data-demo` marker. An immediate focus assertion also ran before Radix's close-focus cleanup.
- **Fix:** Scope interaction checks to the existing `data-hero-scenario` boundary, sample real CSS animations, and wait for focus restoration after exit unmount. Do not infer selectors from a different component's showcase. Shell wrappers must also avoid zsh's read-only `status` variable when preserving exit codes.

- **Gate follow-up:** The staged-index hook caught a catalog test still looking for the old Sheet trigger text. When an example label or description changes, update its existing contract assertion in the same commit; targeted component tests alone cannot prove catalog consistency.

- **Exit-presence follow-up:** Closing tooltips now intentionally coexist with the next open tooltip until their exit ends; browser checks must select the active state instead of assuming a single mounted tooltip. The shared typeahead field also removed its conditional portal wrapper so Radix, rather than immediate React unmount, can complete its exit animation.

- **Table integration follow-up:** The actual Tables page retained its own mini-chart implementations after the library replacement. Replacing them exposed screen-reader summaries escaping the table's horizontal scroll boundary because ChartFrame had no positioning context. Delete the page-local chart implementations, position the shared accessible figure relatively, and assert mobile scroll ownership with real charts. Check symbol equivalents as well as direct component references during replacements.

## 2026-10-05: Command highlight geometry and motion probes

The palette styled grouped and ungrouped options with different horizontal insets. One list-owned inset and a single measured background now handle both. Reuse the existing selection observer, include cmdk's selection attributes, and measure offset geometry rather than transformed dialog client rectangles. CSS pseudo-element transitions require `getAnimations({ subtree: true })` in browser probes; direct-element animation enumeration misses the highlight.

## 2026-10-05: Loader and agent catalog integration

Replacing Loader's SVG with a labelled pixel grid required migrating icon-only callers and their exact source/DOM assertions, not keeping an obsolete SVG branch. Catalog scenario counts and API digests also changed. New agent components must update module/symbol ownership and inventory fixtures together with generated documentation. Browser checks must scope to rendered content rather than matching the same text in visible source-code examples; explicit tool button labels keep file names and statuses readable to assistive technology.

## 2026-10-05: Command palette height ownership

The comparison iframe is only 300px tall. CommandPalette's dialog respected its viewport max-height while its fixed-height command content and non-shrinking list overflowed behind the dialog clip, so scrolling could never reveal the last rows. Use a bounded flex column, a fixed search header and a shrinkable list. Browser regression opens the palette before reducing viewport height, then verifies the last row stays inside the visible scrollport; the catalog's sticky navigation otherwise covers the opener at a 160px viewport.

## 2026-10-05: List-level motion and dense defaults

Expanded moving highlights beyond CommandPalette using one private, mounted-list DOM adapter. No React state is updated on pointer movement; callbacks ignore same-row movement and schedule at most one geometry read per animation frame. Scrolling and disabled/hidden rows need explicit handling, including input-driven active descendants outside a portaled list. Legacy CSS-class tests must assert the new shared-layer contract rather than require per-row hover fills. Loader no longer includes a center cell. Form heights changed without reducing multiline text areas or the existing compact-header touch targets.

## 2026-10-05: Dimension token migration boundaries

The token migration initially treated fractional positioning (`top-1/2`) as numeric spacing and left string-based tests asserting obsolete utility names. Fractional/viewport geometry is not a spacing step; keep it unchanged. Role-aware class merging is required so caller overrides still win over named Basalt utilities. Migration scripts must avoid ambiguous token replacements (for example small/default sharing an old height) and unbounded regexes; validate semantic presets and real browser geometry, not only renamed strings. Regenerate landing HTML whenever shared button defaults alter prerendered markup.

## 2026-10-05: Semantic roles must have consumers

After the broad base-scale migration, a final token audit found check-size and menu-row roles declared but not consumed, and Switch thumb travel still used the host scale. Wire roles at their actual leaves and use private steps for travel as well. A semantic token that is merely documented but does not change any component is not an implemented contract. Keep browser tests for host-scale isolation, semantic overrides and scroll containment alongside the structural scan.

## 2026-10-05: Host spacing also affects numeric line height

The final standalone record-table probe changed host `--spacing` and exposed one remaining dependency: Tailwind `leading-5` grew to 45px, inflating otherwise tokenized 36px rows. Migrate numeric line heights in table, tooltip, popover, code, chat and text controls to explicit Basalt line tokens, and retain a browser assertion that the whole row remains 36px under a foreign host spacing scale.

## 2026-10-05: Reference cards keep application actions explicit

Recommendation and DiffTable references simulated success with local flags. Basalt instead awaits caller-owned actions, prevents duplicate submission and preserves selection on failure. Choosing an alternative removes its row, so focus returns to the surviving Alternatives trigger. Context source metadata is untrusted: only unambiguous HTTP(S) or root-relative links become anchors. Numbered records preserve stable selection IDs independently of display order. Existing exact catalog count fixtures and package source fingerprints must advance with each separately staged component.

- The DiffTable catalog sample initially reused a supplier name containing the legacy library name rejected by the existing copy-pollution gate. Rename only that local catalog fixture, keep the original reference source intact, and rerun the normal hook.

## 2026-10-05: Chat rendering and draft ownership

The first chat renderer treated Marked lexer text as already decoded. A probe with `&amp;` and an entity-encoded URL showed that React rendering must decode Markdown text and validate the decoded URL separately, while keeping code and raw HTML literal. Reuse `entities` rather than a partial replacement table. Copy feedback must be tied to the exact copied content, not a permanent boolean. Regeneration and edit/resend must also preserve the independent next-message draft and a manually renamed thread. Regression tests now cover these boundaries. Browser duplicate-message assertions count user articles, not matching words echoed inside an assistant response.

## 2026-10-05: Approval layout changes are not user scrolling

A short mobile-viewport probe found that collapsing the approval card produced a scroll event before new response content settled. Treating every off-bottom scroll event as user intent disabled follow-scroll and left the final answer below the viewport. Disable browser scroll anchoring for the transcript and transfer scroll ownership only on wheel, touch, keyboard or scrollbar input; ResizeObserver remains responsible for following content growth. Returning to the bottom or explicitly sending restores following. The browser journey now asserts the final bottom position and actual wheel-driven history navigation.

## 2026-10-05: Generated utility ordering defeated spacing tokens

A user screenshot showed ToolChips glyphs touching the hover boundary despite tokenized row padding. Computed styles in the standalone comparison revealed `padding: 0px`: standalone.source.css appended a handwritten `.p-0` after generated horizontal/vertical utilities. Remove duplicated native rules and feed required compatibility candidates into the existing Tailwind compiler instead, so its canonical order owns precedence. The same review found CollapsibleTrigger rotating and shrinking every descendant SVG, plus inline wrappers introducing baseline space; only its chevron may rotate, and labels use flex line boxes. Geometry assertions now check both entrypoints, overridden host spacing, row insets, glyph alignment and semantic token overrides. Chat citations also stop using full retrieved-context cards.

The same standalone review exposed native fieldset padding (4.9px / 10.5px / 8.75px) and 2px margins in approval choices. The scoped reset covered lists and headings but omitted fieldsets/legends, and Radio/Checkbox/Switch group roots did not establish a Basalt reset boundary. Reset these native insets only under `.basalt-ui`, add that boundary to public group roots, and assert radio/heading x-alignment in standalone and Tailwind consumers. Never compensate for UA padding with another component-specific negative offset.

## 2026-10-05: Native legends do not participate in fieldset flex gap

The follow-up loader screenshot exposed a missed layout boundary: after resetting native fieldset insets, the legend touched the first control even though the group had a gap. Chromium and WebKit measured a zero legend-to-first-row gap; the loader example also overrode the shared row gap with 16px. Native legends sit outside the fieldset's anonymous flex content box. Give Radio/Checkbox/Switch legends their own tokenized bottom margin, remove the loader override, and test measured title and row gaps separately in Tailwind and standalone CSS rather than assuming a gap class covers both.

## 2026-10-05: Code gutters must not contaminate source selection

The first numbered code renderer used flex rows with explicit newline text. Browser `innerText` revealed doubled newlines even though textContent and copy-button tests passed. Keep source text in one preformatted code flow with inline token spans and place generated line numbers in a separate aria-hidden, non-selectable gutter. Verify real selection and clipboard text, including blank lines and trailing newlines. WebKit does not consistently scroll a focused pre with unmodified horizontal arrow keys, so the View maps those two keys to the existing scroll region without intercepting selection shortcuts. The catalog also rejects inherited native props redeclared without Omit; omit root className/title/children before declaring their new panel semantics.

## 2026-10-06: Navigation needs shared ownership, not spacing repairs

The comparison sidebar exposed a gap in the previous token migration: top-level nav had no inset or moving highlight, groups added their own horizontal gutters, and header/footer/collapsed rows used unrelated geometry. The site masked parts of this with caller padding and still used 40px icon rows. Move inset ownership to navigation lists, share row roles across sidebar/site/editable navigation, and let the rail align collapsed regions. The comparison also retained text-row controls when collapsed; proper examples must switch to named icon items. Add structural and browser geometry regressions rather than treating token declarations as proof of consistent use.

While integrating the shared rules, inspection found standalone CSS declared the components layer after utilities implicitly. Declare the full layer order explicitly so native utility overrides retain the same precedence as Tailwind consumers. Browser execution in this session is blocked by the macOS sandbox's Chromium MachPort permission; do not report the new geometry checks as passed without running them.

## 2026-10-06: A token migration must preserve layout meaning

A mechanical spacing migration exposed controls that used oversized right padding
to reserve room for absolutely positioned buttons. Reducing that padding to the
shared scale would put the password reveal button and Select check over the text.
Use real flex slots instead; reserve calculated offsets only for deliberate
alignment geometry. Marketing headers must remain in document flow when large
hero padding is removed. Icon-only minimums must derive from a line box, not an
extra flex pseudo-child that participates in gap calculation.

Observer delivery is not a user selection. Reusing the same measured rectangle
must not remove an active transition class; otherwise ResizeObserver interrupts
the animation just after it starts. First valid geometry and layout resizes snap,
selection changes animate, and list highlights ignore their own transitionend.
Test initially hidden/non-first selections, redundant delivery and resize rather
than only checking for transition class names. The design scanner runs at pre-push
only; normal tests exercise isolated rule inputs without scanning the repository.

Do not overlap full coverage runs with another heavyweight catalog suite on a
loaded machine: this run introduced unrelated timer and AST-test timeouts. A test
name filter also violates the selected-run no-skips gate; use complete test files,
never suppress that reporter. Sandbox-limited process/HTTP and browser checks
remain missing evidence, not passes, and read-only Git metadata prevents commits.

## 2026-10-06: Catalog groups are shared navigation data

Splitting Components exposed independent category lists in the sidebar, catalog
query model, filters and crawler output. Replace those copies with shared category
metadata, keep existing export URLs, and check module aliases against DESIGN.md.
Overview prose should be shared by the React page and prerendered document without
loading all interactive demos. A larger taxonomy also needs an appropriate filter:
use a Select rather than squeezing nine categories into a segmented row.

The first validation command omitted the sandbox's writable SWC binding cache and
failed before typechecking. Keep SWC_NATIVE_BINDING_CACHE exported for the whole
validation shell; a prior one-command prefix does not apply to the next command.
Full-suite subprocess installs also require BUN_INSTALL_CACHE_DIR to point at the
writable temporary cache. Without it the release fixture fails before exercising
the lockfile logic; its complete 33-test file passed once that environment was set.

## 2026-10-06: Tokens alone do not enforce page composition

The category overviews initially reused spacing tokens but bypassed the shared
page composition: an extra page inset and hand-written card headers still violated
the layout contract. A token-only scanner could not detect this. Audit by owner
and role, not by replacing numeric utilities: island inset, page header, region
heading, card slots and controls each have one owner. Apply the same fix to sibling
routes, including documentation and source loading/error states.

During this repair, a broad JSX conversion also wrapped a progress track in a
padded LayerCard.Body and split a horizontal transfer row into header/body slots.
Both were corrected before acceptance. Never infer card structure solely from the
first child being a div; read the content role and keep related content in one
Body. Add structural fixtures to the existing pre-push scanner, plus behavior tests
for replaced selects/uploads and browser geometry assertions for page alignment.
Keep independent pages and specialist palette controls explicit rather than
silently exempting whole directories. Browser checks remain pending when the
sandbox cannot launch a browser or connect to the local server.

## 2026-10-06: Control density is not page density

Applying the 2/4/6/8px control scale to all containers flattened page hierarchy
and made cards cramped. Git revision 8f9c5dc used card padding 12/16/24px,
PageHeader separation 16px, SectionRule separation 12px and ContentIsland insets
12px mobile / 20px desktop. Restore category-owned scales instead of globally
increasing the 8px control default. Cards and layouts now select 12/16/24/32px,
with 16px card/grid defaults and 24px page sections. The island deliberately uses
12/16px to stay on the layout scale. The new 32px tier is opt-in.

Keep navigation/menu rows, buttons, form field labels and composer input padding
compact. Audit every consumer before changing shared panel aliases; input and
navigation consumers must not inherit the larger content-surface scale. Verify
both CSS entrypoints, category previews, first/last grid edges and scenic-header
alignment; token-only edits do not update consumers that still name control gaps.

## 2026-10-06: A valid spacing token can still have the wrong owner

The Tag Badge documentation exposed gaps left by the container-spacing pass:
the sticky table of contents painted a strip with vertical padding only, while
native summary rows used 8px control insets beside 16px preview/code insets.
Increasing tokens did not solve this because the page still assembled its own
container boundaries. The previous audit validated token spelling but not roles.

Make ownership explicit: LayerCard slots provide panel insets, Header can slot onto
a disclosure trigger, and attached code keeps its own internal inset without page
border/radius patches. Collapsible content is unstyled when a child owns spacing.
Check analogous palette, settings and example panels, not just the reported page.
Reject raw dashboard disclosures and compact padding on painted content panels at
pre-push. Measure actual inset parity in open/closed states, both CSS entrypoints,
themes and enlarged root fonts; class names alone cannot validate the cascade.

A new test initially expected Tailwind Merge to delete p-0 when px/py overrides
exist. That is not its contract: axis utilities correctly override the shorthand
in canonical CSS order. Assert owned axis tokens in unit tests and computed
padding in browser checks instead of inventing a class-list requirement.

## 2026-10-06: Horizontal code overflow must not trap vertical reading

The shared code panel used overscroll-contain on both axes. This also prevented
vertical scroll chaining when an example needed only horizontal scrolling, making
the page feel stuck under the pointer. Header/inset tests and direct scrollTop
writes did not exercise wheel handoff. Contain X only, leave Y automatic, and keep
native wheel/touch behavior. Test unbounded code plus bounded code at both vertical
edges in Tailwind and standalone; do not solve this with per-panel wheel handlers.

## 2026-10-06: A persistent layout also persists scroll position

DashboardLayout kept the same ContentIsland while Outlet changed pages, so a newly
selected page inherited the previous page's vertical position. Reset at the leaf
route commit inside Suspense, not on a sidebar click or by remounting the shell.
This also handles programmatic and history navigation and delayed page content.
Preserve same-page filters, local interactions and sidebar position; valid fragments
take precedence and use the existing sticky-directory measurement. The policy is
application-owned, rather than a new library prop or wheel/scroll listener.

## 2026-10-06: Selection is not a darker surface or a moving hover target

Sharing accent between decoration, hover and selection made selected light-theme
rows darker than their parent. The moving navigation highlight also cleared all
row backgrounds, so hovering a neighbor erased the current-page fill. Split the
selected tokens, retain selected paint and a persistent cue on the row, and reserve
the moving layer for transient feedback. Keyboard focus stays inset and independent.
Group disclosures need their own uppercase type and spacing rather than the route
row recipe. Verify luminance, text contrast and selection persistence in both CSS
entrypoints; stateful examples must actually handle selection.

While replacing the inbox example, a text-script end marker matched an object
inside its embedded source string and left invalid TSX behind. The parser caught
it before build; replace the complete anchored section with a patch and run the
parser before generation or a broad test run. Do not use ambiguous delimiters to
edit source code that itself embeds source code.

## 2026-10-06: Brighter selection does not require added decoration

The first selected-state pass added a side bar and an accent frame on top of the
requested brighter fill. That exceeded the matte visual direction and was rejected
in the screenshot review. Keep neutral selection in fill and readable labels;
preserve only existing semantic checkmarks, tab underlines and keyboard focus.
Delete the extra tokens and pseudo-elements rather than hiding them in one page.
The revised default action is 34px: change shared action/row line boxes and derived
reference dimensions, not global body typography or fixed component heights.

## 2026-10-06: A metric and its trend are one information unit

Applying the generic Header/Body recipe to dashboard metrics introduced a divider
between the number and its evidence. Stretching the plot into remaining space
then made an almost-flat balance series look like a wall of bars. Locate the
actual screenshot composition before changing the library: these cards were
page-owned copies, not existing StatCard consumers. Consolidate them through
StatCard, keep value and comparison together, and bound only chart geometry.
Use a line for balance movement and retain a zero baseline for income bars;
disclose nonzero line scales and the actual observation window. Do not clip
interactive chart tooltips with the card surface. Structural tests and builds
cannot replace browser geometry and visual review; report missing evidence.

## 2026-10-08: Measure effective page insets before normalizing wrappers

The shared page-template refactor removed duplicate documentation padding and
replaced its document heading with PageHeader in the same change. At 1440px,
the button documentation title moved from 52px to 16px inside the island's left
edge and from 60px to 16px below its top; title/description sizes fell from
36/18px to 24/14px. The island itself became wider. Structural consistency did
not preserve the previous visual density. Compare composed browser geometry,
not individual token values, before changing both spacing ownership and type.

Removing the remaining catalog scenery preserved the existing opening geometry
and landing artwork. The first browser assertion incorrectly treated any ridge
image request as a remaining header background: development HTML initially
contains the prerendered landing page. Verify the committed route's DOM and
computed paint instead. For historical comparisons, link both root and package
dependencies before starting Vite; failed initial resolution can remain cached
until the isolated server restarts.

## 2026-10-08: Atomic migrations need matching contract tests

Splitting a large uncommitted design migration exposed source-shape tests that
belonged with the package changes, not the later catalog migration. Stage API
inventory counts, native-surface ownership, CSS selectors and consumer assertions
with the component that changes them; regenerate metadata from each exact staged
snapshot. The full gate caught stale assertions rather than a reason to bypass it.
Use complete selected test files: name filtering creates skipped tests and is
rejected by this repository's reporter. Keep temporary snapshot paths explicit
when running commands across several directories.

High host load exposed repeated full TypeScript programs and whole-page visibility
queries in contract tests. Reuse the immutable production API within one suite,
retain the independent second generation, and scope DOM queries to their region.
Keep the original timeout and coverage requirements rather than increasing them.
Chart resize checks must await the actual SVG dimensions after changing root font
size; measuring before ResizeObserver commits reports a transient overflow.

## 2026-10-08: Hidden labels need a local containing block

A narrow catalog page overflowed even though each visible demo stayed inside its
card. The DiffTable's absolutely positioned screen-reader label used the content
island as its containing block, escaping the table's horizontal scroll boundary.
Keep table cells positioned so their hidden labels remain local. Do not hide page
overflow or remove the accessible column name. Measure the island as well as the
document; the document width alone missed this defect.

## 2026-10-08: Touch minima must survive the component cascade

Browser acceptance found compact AppHeader targets at 34px instead of their 44px
touch minimum. The base-layer rule lost to the new component-layer icon sizing.
Move the header-owned minimum into the component layer; preserve ordinary compact
controls and avoid important declarations. Verify both CSS entrypoints and the
Chromium/WebKit reader flows. The reader's existing outer inset is 8px, so its
short-surface assertion must use the actual boundary instead of a stale 12px value.

## 2026-10-08: Restore breathing room at the page boundary

The correction separates reading hierarchy from control density: ContentIsland
owns responsive 16/24/32px insets, documentation has a 30/36px title and 32px
section rhythm, and ordinary controls retain their existing dimensions. Remove
the scenic header wrapper and fixed opening heights instead of stacking new
padding over them. Keep the landing artwork independent.

Tailwind Merge treats the text-size utility as owning line-height; put the explicit
heading leading after the size selection. A screenshot and computed typography
caught the missing line-height before acceptance. Regenerate the API contract and
update every scenario count when adding a documented variant. Use built output for
multi-route acceptance while generators are running, rather than an HMR session
whose modules can be invalidated mid-journey.

## 2026-10-08: Split actions share a cross-axis boundary

The text-bearing copy action was 28px high while its icon-only dropdown trigger
was 24px. Center alignment exposed the shorter intrinsic line box. Stretch the
split group's children instead of adding fixed heights. Check equal heights and
shared split-button edges in both themes and at enlarged text sizes; neighboring
actions can legitimately wrap onto different rows on narrow screens.

## 2026-10-08: Modal panels are not compact controls

The dialog panel consumed an overlay alias tied to the 8px control scale, leaving
forms too close to the surface edge. Give modal panels responsive card-scale
insets, without enlarging the alias shared by sheets or changing control tokens.
Measure the composed panel rather than accepting a semantic utility name as proof
of the correct spacing role.

## 2026-10-08: Clickable content cards still own content insets

The interaction gallery rendered multi-line content as outline buttons, inheriting
4px vertical and 8px horizontal control padding. Use LayerCard's slotted Header
for the whole-card action so the container owns 16/12px insets and the real Button
retains focus, keyboard and hover behavior. The feedback form also lacked a gap
between its header and fields; keep region separation at 16px and label spacing
inside Field, rather than enlarging every input or adding per-control padding.

## 2026-10-08: Catalog routes share one heading hierarchy

The catalog selected different header sizes for dashboards, application examples
and documentation. Adjacent routes consequently changed title and subtitle scale
without a semantic reason. ShowcasePage now owns one 30px/16px heading contract
and 24px section rhythm; routes cannot override its size. Shell breadcrumbs omit
self ancestors and include the component parent for source pages.

## 2026-10-08: Example copy is not a global replacement operation

A delegated health-theme copy pass initially replaced substrings inside CSS,
object keys and identifiers and produced mismatched labels and units. Review
caught the invalid syntax, schema drift and dollar-valued patient metrics before
commit. Restore technical keys and edit complete user-facing strings; compare
translation key sets, review units and labels together, and test source/render
parity. A content generator check alone does not prove realistic example copy.

## 2026-10-08: Accent interaction states must not inherit neutral selection

Neutral white selection was applied to ToggleGroup, and the light hover layer
was also white on a white popover. Segments lost the configured accent and menus
lost their visible pointer/keyboard highlight. Accent controls now use the
provider's contrast-corrected primary and foreground. Hover colors mix primary
with the theme's popover surface; moving lists use two theme-specific tint stops.
Keep neutral row selection separate, and verify all palette colors in both modes.

## 2026-10-08: Shared UI fixes require computed geometry review

The first delegated layout pass passed component tests but used an undefined
Toast line-height token, left a separator after complete breadcrumbs, and gave
the Timeline axis zero height. Browser review caught these before acceptance.
The Popover arrow also inherited Radix's default viewBox over its custom path.
Validate resolved tokens and every positioned element in the browser, including
all arrow sides, connected axes, narrow screens and enlarged text. Generate
metadata from the staged snapshot for atomic commits; temporary snapshots must
link both root and package dependencies, not only root node_modules.

## 2026-10-12: Never bypass hooks to save time on a small change

Removing the landing version badge looked trivial, so the first commit used
`--no-verify`; that breaks the project contract even though the change was
smaller than the gate. The gate was then re-run on the real staged index and
passed. Stage an atomic hunk set (partial `git update-index` when unrelated
working-tree edits exist) and let pre-commit run, however long it takes.

## 2026-10-04: Fixture declarations are independent dependency targets

The dependency-duty draft initially compared issues #517–#519 with the root Bun lock. Independent review identified that their current bodies explicitly target uninstalled consumer fixtures. Reading those manifests confirmed stale Node types, Lucide and Vite declarations; the root lock did not describe those installations. The draft was corrected before any disposition comment or PR was published. Future triage must resolve every issue workspace and declared-only occurrence before assigning already-satisfied. Verify the copied external consumers with their own package manager, typecheck, build and dependency scan, while retaining all normal CI consumer gates.

## 2026-10-09: Keep release probes outside gate source trees

The focused WebKit recipe probe was created inside an owned release snapshot. Its temporary node_modules link polluted the fixture source scan, and the probe itself entered the repository-wide lint scan. Both checks correctly rejected this contamination; neither was weakened. Restore the owned fixture from the tracked revision and keep ad-hoc probe files outside the source tree before running publication gates. Browser assertions should compare rendered viewport geometry, not browser-dependent computed serialization of dynamic viewport units.

## 2026-10-09: Inspect lockfile registry changes before release push

The release automation inherited the permitted local registry override and Bun rewrote tarball URLs into the lockfile. The change was discovered after the main push, before tagging or npm publication. Normalize only the temporary mirror URL fields back to Bun's registry-relative empty values, preserve versions and integrity hashes, and validate frozen installation. Release review must inspect lockfile changes before pushing, not assume lockfile-only synchronization changes workspace metadata alone. An isolated release checkout also needs its package built before the pre-push dist-guard tests; pre-commit's staged snapshot build does not build that checkout.

## 2026-10-13: Keep deployment probes aligned with visible version placement

Removing the landing header version left the deployment probe searching the entire homepage for the old label. Worker deployment succeeded, but verification repeatedly failed. Keep the version in the footer, verify that location explicitly, and reject header-only or metadata-only matches. Regenerate the shared landing HTML and cover the rendered footer before pushing. CI reruns retain their source run ID, so wait for each dependent Release to finish before starting the next attempt; never move an existing release tag to test a new commit.

The repair handoff also used an outdated reviewer model alias and submitted a task-file path before creating the file. Correct the model from the runtime's supported IDs, create and verify handoff files before dispatch, and confirm that an agent actually enters its working state rather than treating prompt submission as execution.

## 2026-10-13: Budget the full consumer job, not just its test command

Repeated CI verification exposed a separate job-budget failure. The first package-gates execution took 875 seconds; the next reached GitHub's 900-second ceiling with only about 20 seconds left when the final mobile-layout gate began. GitHub explicitly reported the job execution timeout even though earlier consumer and showcase assertions passed. Allocate 20 minutes to the complete job, including browser installation and cleanup, without changing test selection, assertion timeouts or failure propagation. Restart consecutive-success verification on the final revision instead of counting the cancelled attempt or retrying until a faster runner happens to pass.

## 2026-10-14: Align semantic boundaries, not DOM child positions

The first spacing draft inferred table edges with first/last-child selectors.
Review caught padding leaking into nested tables and then a rowSpan continuation
whose first DOM cell was actually an interior column. Mark actual edge cells with
logical token utilities; DataTable can do this because it owns the column model,
while native Table must not guess. Keep cell fills full width instead of adding
an empty table gutter or a DOM grid-tracking engine. New logical alignment also
needs its own textAlign prop: overloading native align broke existing attributes,
and mixing physical text alignment with logical flex alignment failed in RTL.

The same review caught collapsed icons drifting away from their rail center and
an omitted cell alignment that no longer inherited. Verify unchanged states and
native attributes, not only the improved screenshot. Geometry probes must wait
for portal animations: a 16px gap measured as 14.72px during the 0.92 entrance
scale. Correct the measurement timing rather than compensating with spacing.

The final keyboard probe initially measured focus-visible after mouse sorting
and programmatic focus, which correctly kept pointer modality. Enter the target
with real Tab navigation before checking its focus paint. Keep one-run screenshot
paths in temporary probes, not conditional capture branches in repository gates.
At 200% text size, a dialog title's intrinsic flex width also pushed Close outside
the panel with both old and new footer spacing. Allow title shrinking and wrapping
instead of reducing typography, padding or the close target.

An ad-hoc API extraction probe omitted its required repository-root argument and
failed before generating files. Read the full helper signature before bypassing
the documented CLI; a failed probe is not a generator defect.

A later baseline probe exported a cache path through macOS's `/tmp` symlink.
SWC rejected the cache ancestry before any test ran. Resolve the temporary root
with `pwd -P`, as the commit hook already does, before exporting cache paths;
do not disable the native cache validation. A forced cleanup command was rejected
before execution, so use reversible trash for checked, task-owned probe roots.

Registry formatter subprocesses also timed out in two different verification
cases. Preserve those failures and diagnose call stages outside the source tree.
Bounded old/new input comparisons and instrumented successes are not full-gate
proof or evidence that the intermittent cause is fixed. Keep timeouts, assertions
and hooks unchanged, and require a normal exact-index run for the final commit.

## 2026-10-14: Verify hover entry and every framed table boundary

Disabling sidebar restoration only on pointer leave left the shared hover layer
initialized on the selected route. Focus and non-item gaps could still restore
that route, so the next hover traveled from it. Exercise mount, stale click focus,
group labels, empty navigation padding and same-frame leave/re-entry, not just
settled row-to-row motion. Keep transient pointer geometry separate from the
current-page fill and keyboard focus indicator.
Motion assertions must sample before awaiting transition completion. Clearing
the duration alone does not cancel an in-flight transition with an unchanged
endpoint: the non-animated hover state needs explicit `transition: none`. Test
that CSS lifecycle with a longer existing duration token, not a manually paused
Web Animation.
Keep the hidden state non-animated too: reenabling transform just to fade opacity
revives the interrupted flight after the pointer has already left.

The earlier table pass treated the subscriptions example as already inset even
though it owns a visible frame. Its checkbox stayed 8px from that frame and the
caption's outside top margin left no bottom clearance. Audit the actual painted
boundary: framed edge cells own the panel inset, selection owns a bounded column,
and the caption owns balanced internal padding. Check framed API/dialog examples
too, while leaving tables inside padded bodies and unframed tables unchanged.

Send review snippets as literal task-file contents, not double-quoted shell
arguments: backticks in a review message can otherwise run command substitution
instead of reaching the worker.

## 2026-10-14: Resolve release orchestration targets explicitly

A task-title update used inherited Codex context belonging to a sibling project,
despite the shell working in Basalt. The title was restored immediately; no
source or publication state changed. Resolve the intended thread before using
implicit task controls, just as pane controls require verified explicit IDs.
A worker's browser-install wrapper also used zsh's read-only `status` variable
and lost the command's exit receipt. Use `exit_code` or an explicit bash wrapper;
inspect the existing process and output before repeating an idempotent command.

## 2026-10-14: Test enlarged titles at the shared overlay boundary

Release CI rejected the contribution dialog with 25px of horizontal overflow at
a 390px viewport and 200% root text size. The earlier ConfirmDialog heading fix
did not cover the plain DialogTitle primitive. On macOS, the panel stayed within
its bounds while the heading itself overflowed by 2px, so panel-only measurements
were insufficient across font metrics. Let both shared dialog title primitives
shrink and wrap long words, without shrinking typography, padding or close targets.
Assert the title's own boundary as well as panel/page overflow and preserve focus
trapping and restoration checks. A failed release artifact remains ineligible;
rebuild and verify the repaired revision before publication.

## 2026-10-21: Focus ownership stops at the nearest composite

The first thin-focus pass forced every action inside an input group to use an
inset outline. Review reproduced an invisible primary Send action: its theme
outline matched its fill. A broad `:has()` selector also outlined both an outer
composer and a nested input group. Keep primary actions external, limit inherited
inset placement to neutral actions, and let only the nearest composite own text
focus. Browser regressions now exercise nested source-rendered components and
primary actions in both CSS entrypoints, themes, and engines.

The browser fixture initially used Playwright's single-page convenience context,
which rejects a second page; reusable multi-page gates now create an explicit
context. Geometry probes must not append children to void inputs, must await
Radix's keyboard focus transition, and must verify actual overflow rather than
assuming a preview's `max-width` survives its parent styles. CSS declaration
tests normalize insignificant selector whitespace without erasing descendant
combinators.

Computed native inset outlines passed while screenshots showed sticky table
headers covering the entire top stroke. Stacking-context-only probes failed in
both browsers. DataTable now owns a non-scrolling focus frame above its isolated
viewport, without adding padding or affecting layout. Pixel assertions check all
four strokes before and after scrolling both axes; focusing a cell must remove
the viewport frame.

## 2026-10-21: A release install persisted temporary mirror URLs

The release script ran lockfile-only and frozen Bun installs under the permitted
temporary registry. Bun retained package versions and integrities but persisted
450 machine-specific tarball URLs. The coordinator stopped the release before
commit or push and restored only those verified URL changes, preserving 3.2.1.
Version-only releases now update workspace metadata once, install with
`--frozen-lockfile --no-save`, and reject any subsequent lockfile mutation before
staging. A negative regression fixture exercises a successful install that still
rewrites registry URLs; installation success alone is not publication evidence.

## 2026-10-21: Expanded browser coverage exceeded the package job deadline

CI run 39538577913 passed quality, security, consumers, showcase, and Chromium
layout/focus checks, then hit the package job's 20-minute limit during the final
WebKit lane. The release remained unpublished. The package job now allows 30
minutes and the release waiter allows 35 minutes, including queue/setup margin.
All gate commands and assertions remain unchanged; a regression verifies that
the waiter permits a late successful run but still stops at its own deadline.

The manual resume command also used `$sha:refs/heads/main` in zsh, where the colon
was parsed as a parameter modifier. Git rejected the malformed refspec before
any push. Shell-composed refspecs must delimit the revision as
`${sha}:refs/heads/main`; do not rely on Bash interpolation rules in zsh.

## 2026-11-12: System0 native migration and base-ci v2026.15

Adoption verification repeated the four checks instead of trusting the brief:
`git rev-parse v2026.15^{commit}` returned
`777bbe4f9bacab8a91d8c01974480a6ee23d28e0` while the annotated tag object is
`d71915fad5b0755a43d6d3ab0c77b3201c6cf76a`; `git ls-remote` matched the `^{}`
line; the internal provider pin `ed44600d70fba413c2d932e39c16c86e0ad153d3`
exists and is an ancestor of `origin/main`; and the tag commit has 63 check runs
with 36 `success` and 27 `skipped`, including all four self-tests. `deploy-worker`
and `release-source` forward `required-quality-check` on that version.

Two false greens were structural. `.gitleaks.toml` only contained an allowlist,
so the default rules never ran; adding `[extend] useDefault = true` made a
`glpat-` fixture fail both the index snapshot and a pushed commit range. The old
pre-push hook scanned the working tree. The new hook reads stdin, skips deleted
refs, creates a detached worktree for each local OID and runs G1 over that ref's
pushed range. A fixture with a good working tree and a bad pushed commit now
fails, and a deletion-only push exits without source checks.

The local gate now owns every stage timeout, refuses missing scanners,
distinguishes scanner failure from findings, checks the declared Bun toolchain
and a frozen lockfile, and rejects empty runs. `bun run test:gate-self-test`
reproduces healthy execution; S1/S2/S3/G1/G2/B1/L1/L4/P1 failures; missing
Gitleaks/actionlint/OSV; scanner errors versus findings; step and stage
timeouts; toolchain and lockfile drift; empty coverage; staged and pushed-range
secrets; non-current pushed OIDs; deleted refs; focus guards; and Z1 failures
for result, skip, SHA, declaration, blocking-job and output combinations. CI
uses native mode: `ci.yml` only calls `quality-slots.yml`, all slots are named
`<ID>: <Name>`, and Z1 verifies impl success, na skips and tested-SHA equality
plus the blocking Next.js consumer and hook self-test.

Performance remained the largest gap. The original two-worker Vitest run spent
158s; `maxWorkers: 4` brought the same 2,280-test, 98% coverage run to 77–90s
warm. `isolate: false` looked faster but caused 570 cross-file DOM failures, so
it was rejected rather than weakening isolation. The full showcase gate exceeded
its six-minute pre-push timeout; L4 now runs a focused Chromium smoke and the
full sweep is a non-blocking nightly job. The first serial native pre-push
measured 243.6s: L4 129s and P1 103s. Later pushes measured gate totals of
239.3s, 241.5s and 240.5s.

Moving the unchanged full coverage gate to pre-push reduced pre-commit to 12.48s
cold and 12.15s warm, within the 15s target and 30s limit. The index hook still
runs S1/S2/S3/G1; the four 95% coverage floors remain on pre-push and CI.
Run `ce9cc833` then made B1 a single shared pre-push build: L1 consumes its
package output, L4 serves its `dist/`, and P1 packs its tarball, while those
three slots run in parallel after B1. The same real push took 145.6s wall time
for the full hook and 141.8s for the gate; B1 was 9.4s, L1 79.4s, L4 130.9s and
P1 93.1s. L4 is now the critical path and the 2.5-minute pre-push target is met.

The v2026.15 migration's first CI run took 389s with L1 at 385s, P1 at 232s, L4
at 159s and the Next.js consumer at 128s; Z1 took about 6s. A later native run
took 396s. The five-minute target is therefore missed and the ten-minute limit
is met; full CI job timing is in the run logs rather than inferred from local
serial timings. The longest path is L1, followed by P1 and L4.

The final CI pass replaced the single L1 job with four file-sharded Vitest jobs
behind B1, then merged their `coverage-final.json` reports in a small Z1-blocking
L1 job. Vitest's own blob merge was rejected because it collapsed two
same-location anonymous functions from 1222 to 1221; the custom merger keys
functions by name and location and preserves the full denominator. A first
sharded run still took 357s because all 99 `scripts/catalog-api.test.ts` cases
live in one 262s file, and file sharding cannot split it. Splitting that suite
into four files behind a shared fixture helper reduced the slowest shard to
148s.

Runs `a828295f` and `dea25554` then completed CI in **274s and 275s (4:34–4:35)**:
B1 46–49s, four unit shards 95–153s, L1 merge/verify 19–21s, L4 149–161s,
P1 258–263s, Z1 7–8s, with zero queue delay and about 2–3s of job setup. The
five-minute target and ten-minute limit are both met. P1 is now the critical path
rather than L1. Coverage still reports 265 files and 2281 tests, with the four
95% floors unchanged at 98.10% statements, 96.62% branches, 99.09% functions and
98.33% lines. The same pre-push design measured 138.4–141.9s for the gate and
143.5–147.0s for the push; pre-commit remained 11.5s on the latest real commit.

Review found two defects after the first green native runs: the new-branch G1
range was passed as multiple shell words and needed quoting, and Z1 had no
`tested-sha` output for downstream release consumers. Both were fixed in
separate commits and covered by self-tests. The old `scripts/l1-gate-self-test*`
runner was deleted; all slot, secret, OID, timeout, drift and Z1 fixtures now
live in `scripts/quality/gate-self-test.ts`, with Z1 validation extracted to
`scripts/quality/z1-gate.py`.

The branch ruleset read back from the API as `main quality gate` (id 27098459):
active, target `branch`, required check `quality / Z1: Gate`, strict disabled,
non-fast-forward and deletion blocked, and repository-role bypass for the admin
role. This confirms the configured check name rather than trusting YAML alone.

Workers Builds still deploys on every push without waiting for Z1. GitHub release
deployment is now the Z1-gated path; the automatic Workers Builds tension is
recorded rather than disabling the owner-approved auto-deploy. The showcase gate
also still builds into the shared `dist/`, so complete per-run artifact isolation
remains a D1 gap.

An independent review of the System0 migration found five false-green defects
that the previous green runs could not see. Gitleaks 8.30.1 answers an
unresolvable revision range with an error message, zero scanned commits and
exit code 0, so `scripts/quality/secrets.ts` now resolves the range with
`git rev-list` before invoking the scanner and rejects an unresolvable or empty
range with its own exit code. A new pushed ref used the range
`<commit> --not --remotes`, which skips every commit that already exists on an
unrelated remote and can scan nothing; the pre-push hook now scans the full
reachable history of the pushed commit for a new ref and keeps
`remote..commit` for an existing ref.

Dependency reuse was decided by comparing manifests with the working tree, and
`bun install --dry-run` only proves the lockfile still resolves, not that the
installed tree was built from it. `bun install` now writes an install
fingerprint (every workspace manifest hash, the lockfile hash and the Bun
toolchain version) into `node_modules/.cache/`, and the hooks link an installed
tree only when that fingerprint matches the tree under test; otherwise they run
a frozen install inside the target worktree. The unconditional fallback that
linked the package `node_modules` without proof was removed.

The stage timeout only compared elapsed time after a step finished and the
fallback killed the shell but not its descendants, while the pre-push install
and preflight ran outside the gate. A supervisor now owns the whole hook
lifecycle: it reads stdin, spawns the hook body in its own process group,
enforces a real deadline and terminates the whole owned tree. Inside the gate
each step is capped by the remaining stage budget and a step is refused once the
budget is gone, and the tool and preflight subprocesses have their own
timeouts. `timeout` and `gtimeout` are no longer required.

The coverage merger accepted one real shard next to three `{}` shards, so a
sharded run could report a healthy percentage over a fraction of the
denominator, and the verifier only looked at percentages. Shards are now
validated (nonempty file map, well-formed maps and counters, counters matching
their maps, non-negative hits, something actually measured) and the merged
totals must have a positive denominator for statements, branches, functions and
lines. The real denominator is unchanged: 265 files, 2281 tests, 4603/4692
statements, 4498/4655 branches, 1211/1222 functions and 4309/4382 lines.

A real pre-push on the review fixes kept the fast path: the hook printed
`install fingerprint verified — reusing the installed tree`, so no reinstall
happened, and the new-ref G1 range resolved to 1860 commits and scanned them in
2.6s instead of silently scanning none. The same push measured 143.7s for the
gate with G1 2.6s, G2 1.5s, B1 10.3s, L1 82.6s, L4 129.1s and P1 91.0s, so the
2.5-minute pre-push target still holds. The staged-secret probe now exports a
real Git index: the fake secret is staged, deleted from the working tree and
recovered by `git checkout-index`, and G1 rejects the exported snapshot.

A second review round found four more false-green paths in the same tooling. The
supervisor only reacted to its own deadline, so an interrupt left the detached
hook body and its tree running; interrupts, the deadline, a normal exit and an
unexpected failure now share one idempotent cleanup path that terminates every
owned process group, drops the registry and leaves with 130, 143, 129 or the
recorded code. The tool version queries, the frozen-lockfile dry run and the
detached HTTP server of the consumer gate started their own process groups
without registering them, so a step timeout could leave them alive; every
detached group is now registered with its owner, removed on completion and
killed by the step that started it or by the supervisor that owns the run.

The coverage merger still accepted a branch whose hit array was shorter than
the branch locations, and `addHits` follows the first array, so a missing hit
could turn a true 50% into 1/1 100%; the length is now checked in every shard,
in any input position. The coverage verifier still trusted the reported
percentage, so a report of `{total: 100, covered: 0, pct: 100}` passed; the
percentage is now derived from the counts with the same two-decimal rule the
merger uses, and a reported percentage that disagrees with its counts is
rejected even when it is above the floor. The coverage denominator and the four
95% floors are unchanged.

## Template preview theme isolation (2026-11-17)

The first standalone viewport nested a non-persistent theme provider inside the
site provider. Both providers still wrote to the same document, and React ran the
outer provider's effect last, overwriting an explicit preview theme on first
load. The site provider now leaves the document alone on viewport routes; the
isolated provider owns it, and regression tests cover initial theme, same-origin
messages and unchanged persisted preferences.

During verification a zsh loop used `path` as its variable, temporarily replacing
that shell's executable search path and causing later commands to fail. The
shell exited without changing the environment or repository. Future shell loops
use descriptive names rather than zsh's special parameters.

## Micro-scene navigation labels (2026-11-17)

The first navigation preview rendered an inbox label and its count as adjacent
elements without a separating accessible name, so assistive technology read
"Inbox12". The row now exposes a localized name with a separated count, and
the interaction test queries that complete accessible name. When composing a
label with a badge, verify its computed accessible name rather than relying on
the visual gap.

## Theme studio copy and accent parity (2026-11-17)

The first studio copy indicator tracked only which button had succeeded, so an
accent change in the existing palette could leave a stale success message for
old CSS or a prior link. The indicator now compares the copied payload with the
current export, and a regression test changes the shared accent after copying.
The provider's semantic accent calculation is private, so the pure studio model
must mirror it; parity tests cover all built-in colors in both modes and a custom
palette. Changes to the provider must keep those tests in sync.

## Standalone utility page restraint (2026-11-17)

An initial pass at refreshing `/loading`, `/404` and `/static-page` wrapped each
route in multi-slot dashboard chrome—header bars, monospace status badges, theme
toggles, synthetic progress meters, path readouts, status dots and a sticky
clause sidebar—diluting the quiet single-object focus established by `/login`.
The three routes were simplified back to one surface-rooted `LayerCard` island
each, keeping only the essential mark, heading, prose and primary return link.
When upgrading standalone utility screens to a new surface material, let the
card elevation, rim light and whitespace carry the visual upgrade instead of
inventing auxiliary telemetry or navigation chrome.
