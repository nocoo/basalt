import { APP_VERSION } from "../lib/version";

export type AgentPromptId = "onboard" | "upgrade" | "clean-usage";

export type DesignContractZoneId =
	"corners" | "spacing" | "cards" | "surfaces" | "primitives" | "mobile";

export interface ComponentImportTarget {
	symbol: string;
	importPath: string;
}

export interface BareControlReplacement {
	rawPattern: string;
	targets: readonly ComponentImportTarget[];
	notes: string;
}

export interface CssPruningCheck {
	id: string;
	title: string;
	rgArgs: string;
	command: string;
	action: string;
}

export interface DesignContractZone {
	id: DesignContractZoneId;
	title: string;
	badge: string;
	ruleSummary: string;
	good: {
		headline: string;
		points: readonly string[];
		codeExample: string;
	};
	bad: {
		headline: string;
		points: readonly string[];
		codeExample: string;
	};
	auditCommands: readonly { label: string; rgArgs: string }[];
	auditScript: string;
	fixPrompt: string;
}

export interface AgentTriageRule {
	caseId: "A" | "B" | "C";
	promptId: AgentPromptId;
	condition: string;
	targetSection: string;
	actionSummary: string;
}

export interface AgentPromptEntry {
	id: AgentPromptId;
	title: string;
	badge: string;
	audience: string;
	summary: string;
	whenToUse: string;
	highlights: readonly string[];
	prompt: string;
}

const DEFAULT_ORIGIN = "https://basaltui.com";

const SCAN_HELPER_PREAMBLE = [
	"# Run from the consuming app directory (e.g. repo root or apps/web in a monorepo).",
	'ROOTS=(); for d in src app pages components styles; do if [ -d "$d" ]; then ROOTS+=("$d"); fi; done',
	'[ "${#ROOTS[@]}" -gt 0 ] || { echo "No source roots found; set ROOTS=(...) explicitly." >&2; exit 2; }',
	"SCAN_ERRORS=0",
	"scan() {",
	'  local label="$1"; shift',
	'  echo "=== $label ==="',
	"  local rc=0",
	'  rg "$@" "${ROOTS[@]}" || rc=$?',
	'  if [ "$rc" -gt 1 ]; then SCAN_ERRORS=1; echo "SCAN_ERROR ($rc): $label" >&2; fi',
	"}",
];

function buildScanScript(checks: readonly { label: string; rgArgs: string }[]): string {
	return [
		...SCAN_HELPER_PREAMBLE,
		...checks.map((c) => `scan ${JSON.stringify(c.label)} ${c.rgArgs}`),
		'[ "$SCAN_ERRORS" -eq 0 ] || { echo "Incomplete audit: one or more scans failed (exit >= 2)." >&2; exit 2; }',
	].join("\n");
}

export const BARE_CONTROL_SCAN_ARGS = `-n '<(select|option|input|textarea|button|dialog|table|progress|meter)\\b|role=(\\{)?["\\x27]?(listbox|combobox|dialog|alertdialog|menu|tablist|switch)\\b|fixed inset-0'`;

export const PALETTE_SHADOW_GLASS_SCAN_ARGS = `-n '(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|(^|[^[:alnum:]_-])(bg-white|bg-black|shadow-(xs|sm|md|lg|xl|2xl))([^[:alnum:]_-]|$)|(^|[^[:alnum:]_-])backdrop-blur\\b'`;

export const COMPONENT_OVERRIDE_SCAN_ARGS = `-n -U '<(LayerCard(\\.(Body|Header|Footer|Well))?|Button|LinkButton|Input|Select|SelectTrigger|Textarea|DialogContent|AlertDialogContent|SheetContent|Badge|StatCard|Field|TabsContent|Empty|Banner|DataTable|SectionRule)\\b(?:<[A-Za-z0-9_.,\\s|&]+>)?(?:=>|[^>]){0,240}?className='`;

export const ARBITRARY_SPACING_SCAN_ARGS = `-n '(p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|ms|me|ml|mr|gap|space-y|space-x|rounded|text|h|w)-\\[[0-9]|(^|[^[:alnum:]_-])(p|px|py|pt|pb|ps|pe|pl|pr|m|mx|my|mt|mb|gap|space-y|space-x)-(0\\.5|1\\.5|2\\.5|3\\.5)([^[:alnum:]_-]|$)|basalt-space-(xs|md)'`;

export const PRIVATE_CSS_SCAN_ARGS = `-n '(\\.basalt-|\\[data-basalt-|\\[data-slot=|!important)' --glob '*.css'`;

export const SOLID_INK_SCAN_ARGS = `-n '(^|[^[:alnum:]_-])text-basalt-(danger|warning|success|info)-solid([^[:alnum:]_-]|$)'`;

export const CONTROL_BORDER_OVERRIDE_SCAN_ARGS = `-n -U '<(Button|LinkButton|SelectTrigger|Input|Textarea|Toggle)\\b(?:=>|[^>]){0,240}?border-basalt-border'`;

export const RAW_RADIUS_SCAN_ARGS = `-n '(^|[^[:alnum:]_-])rounded-(none|xs|sm|md|lg|xl|2xl|3xl|\\[[^\\]]+\\])([^[:alnum:]_-]|$)'`;

export const PRIMITIVE_RADIUS_SCAN_ARGS = `-n -U '<(LayerCard|Button|LinkButton|Input|SelectTrigger|Textarea|DialogContent|SheetContent|Badge)\\b(?:=>|[^>]){0,240}?rounded-'`;

export const CARD_OVERRIDE_SCAN_ARGS = `-n -U '<LayerCard\\b(?:=>|[^>]){0,240}?className=(?:=>|[^>]){0,160}?\\b(border|ring-|shadow-|bg-)'`;

export const OVERFLOW_WRAPPER_SCAN_ARGS = `-n 'overflow-(hidden|auto|x-auto|y-auto)'`;

export const MOBILE_VIEWPORT_UNIT_SCAN_ARGS = `-n '(^|[^[:alnum:]_-])(min-|max-)?h-screen([^[:alnum:]_-]|$)|100vh'`;

export const MOBILE_ISLAND_OVERFLOW_SCAN_ARGS = `-n -U '<ContentIsland\\b(?:=>|[^>]){0,240}?(?:^|[\\s"\\x27])overflow-(auto|hidden|scroll|y-auto|x-auto)'`;

export const MOBILE_FIXED_BOTTOM_SCAN_ARGS = `-n '(^|[^[:alnum:]_-])fixed\\b[^"\\x27\\n]*\\bbottom-(0|[1-9]|px|basalt-[0-9])'`;

export const MOBILE_HANDROLLED_DRAWER_SCAN_ARGS = `-n -U '<SheetContent\\b(?:=>|[^>]){0,240}?side=["\\x27]left["\\x27]'`;

export const RESPONSIVE_GRID_SCAN_ARGS = `-n 'className="([^"]*\\s)?grid\\b[^"]*\\b(sm|md|lg|xl):grid-cols-'`;

export const BARE_CONTROL_REPLACEMENTS: readonly BareControlReplacement[] = [
	{
		rawPattern: "`<select>`, `<option>`, custom value dropdown",
		targets: [
			{ symbol: "Select", importPath: "@nocoo/basalt/components/select" },
			{ symbol: "Combobox", importPath: "@nocoo/basalt/components/combobox" },
			{ symbol: "MultiSelect", importPath: "@nocoo/basalt/components/multi-select" },
		],
		notes:
			"Value selection only (`Select` single pick, `Combobox` searchable, `MultiSelect` multi-tag). Keep action menus on `DropdownMenu`.",
	},
	{
		rawPattern: '`role="menu"`, action dropdowns, anchored overlays, hints',
		targets: [
			{ symbol: "DropdownMenu", importPath: "@nocoo/basalt/components/dropdown-menu" },
			{ symbol: "Popover", importPath: "@nocoo/basalt/components/popover" },
			{ symbol: "Tooltip", importPath: "@nocoo/basalt/components/tooltip" },
		],
		notes:
			"Preserve command/action menu semantics (`DropdownMenu`) instead of converting action menus into value pickers.",
	},
	{
		rawPattern: "`<input>` (text, password, search, date)",
		targets: [
			{ symbol: "Input", importPath: "@nocoo/basalt/components/input" },
			{ symbol: "SensitiveInput", importPath: "@nocoo/basalt/components/sensitive-input" },
			{ symbol: "InputGroup", importPath: "@nocoo/basalt/components/input-group" },
			{ symbol: "DatePicker", importPath: "@nocoo/basalt/components/date-picker" },
			{ symbol: "Field", importPath: "@nocoo/basalt/components/field" },
			{ symbol: "Label", importPath: "@nocoo/basalt/components/label" },
		],
		notes:
			'Wrap inputs in `Field` + `Label` (`htmlFor`) so validation wires `aria-invalid` and `aria-describedby`. Keep `<input type="hidden">` native.',
	},
	{
		rawPattern: "checkbox, radio, switch, range slider",
		targets: [
			{ symbol: "Checkbox", importPath: "@nocoo/basalt/components/checkbox" },
			{ symbol: "RadioGroup", importPath: "@nocoo/basalt/components/radio" },
			{ symbol: "Radio", importPath: "@nocoo/basalt/components/radio" },
			{ symbol: "Switch", importPath: "@nocoo/basalt/components/switch" },
			{ symbol: "Slider", importPath: "@nocoo/basalt/components/slider" },
		],
		notes:
			'Replace custom `role="switch"` / `role="checkbox"` divs and bare native `<input type="checkbox|radio|range">`.',
	},
	{
		rawPattern: "`<textarea>`",
		targets: [{ symbol: "Textarea", importPath: "@nocoo/basalt/components/textarea" }],
		notes: "Supports natural growth, `autoResize`, and shared error/focus styling.",
	},
	{
		rawPattern: "`<button>`, action `<a>`, segmented toggles",
		targets: [
			{ symbol: "Button", importPath: "@nocoo/basalt/components/button" },
			{ symbol: "LinkButton", importPath: "@nocoo/basalt/components/button" },
			{ symbol: "SegmentControl", importPath: "@nocoo/basalt/components/segment-control" },
			{ symbol: "ToggleGroup", importPath: "@nocoo/basalt/components/toggle-group" },
		],
		notes:
			'Basalt `Button` defaults to `type="button"`, whereas an untyped native `<button>` inside `<form>` defaults to `type="submit"`. Preserve explicit `type="button"` (e.g. Cancel, toggles) and `type="reset"`, and map untyped/implicit-submit native form buttons to explicit `type="submit"`. Wire `LinkProvider` when using a client router.',
	},
	{
		rawPattern: '`role="tablist"`, tab panels, disclosures',
		targets: [
			{ symbol: "Tabs", importPath: "@nocoo/basalt/components/tabs" },
			{ symbol: "Accordion", importPath: "@nocoo/basalt/components/accordion" },
			{ symbol: "Collapsible", importPath: "@nocoo/basalt/components/collapsible" },
		],
		notes:
			"Keep tab-panel keyboard semantics (`Tabs`) distinct from segmented value toggles (`SegmentControl`).",
	},
	{
		rawPattern: "`<dialog>`, `fixed inset-0` modals & drawers",
		targets: [
			{ symbol: "Dialog", importPath: "@nocoo/basalt/components/dialog" },
			{ symbol: "AlertDialog", importPath: "@nocoo/basalt/components/alert-dialog" },
			{ symbol: "ConfirmDialog", importPath: "@nocoo/basalt/components/confirm-dialog" },
			{ symbol: "Sheet", importPath: "@nocoo/basalt/components/sheet" },
		],
		notes:
			"`DialogContent`, `AlertDialogContent`, and `SheetContent` own `flex-col gap-basalt-layout` (16px) and focus trapping.",
	},
	{
		rawPattern: "`<table>`, custom data grids",
		targets: [
			{ symbol: "Table", importPath: "@nocoo/basalt/components/table" },
			{ symbol: "DataTable", importPath: "@nocoo/basalt/components/data-table" },
			{ symbol: "TablePager", importPath: "@nocoo/basalt/components/table-pager" },
		],
		notes:
			"Use `Table` for static tabular data; `DataTable` provides built-in sorting, filtering, selection, pagination, and single-layer empty/error cells.",
	},
	{
		rawPattern: "`<progress>`, `<meter>`, custom bars",
		targets: [
			{ symbol: "Progress", importPath: "@nocoo/basalt/components/progress" },
			{ symbol: "Meter", importPath: "@nocoo/basalt/components/meter" },
		],
		notes: "Meets WCAG SC 1.4.11 non-text contrast in light and dark modes.",
	},
	{
		rawPattern: "Hand-rolled empty, loading, upload, alert & toast",
		targets: [
			{ symbol: "Empty", importPath: "@nocoo/basalt/components/empty" },
			{ symbol: "LayerCard", importPath: "@nocoo/basalt/components/layer-card" },
			{ symbol: "Skeleton", importPath: "@nocoo/basalt/components/skeleton" },
			{ symbol: "Banner", importPath: "@nocoo/basalt/components/banner" },
			{ symbol: "FileDropzone", importPath: "@nocoo/basalt/components/file-dropzone" },
			{ symbol: "UploadQueue", importPath: "@nocoo/basalt/components/upload-queue" },
			{ symbol: "Toaster", importPath: "@nocoo/basalt/components/toast" },
			{ symbol: "toast", importPath: "@nocoo/basalt/components/toast" },
		],
		notes:
			"Use `LayerCard.Empty` (via `LayerCard`) inside cards; mount one global `<Toaster />` without an `id`; call `toast(message)` with a required message argument.",
	},
];

export const CSS_PRUNING_CHECKS: readonly CssPruningCheck[] = [
	{
		id: "bare-html-controls",
		title: "Bare HTML & hand-rolled controls (candidates)",
		rgArgs: BARE_CONTROL_SCAN_ARGS,
		command: buildScanScript([
			{ label: "Bare HTML & hand-rolled controls", rgArgs: BARE_CONTROL_SCAN_ARGS },
		]),
		action:
			"Inspect each hit in owned app UI; replace bare UI primitives with the matching @nocoo/basalt component while preserving form submit/reset semantics and legitimate native/third-party controls.",
	},
	{
		id: "palette-shadow-glass",
		title: "Raw Tailwind palettes, shadows & glassmorphism",
		rgArgs: PALETTE_SHADOW_GLASS_SCAN_ARGS,
		command: buildScanScript([
			{ label: "Raw palettes, shadows & glass", rgArgs: PALETTE_SHADOW_GLASS_SCAN_ARGS },
		]),
		action:
			"Replace with bg-basalt-*/text-basalt-*/border-basalt-*/shadow-basalt-* tokens and remove backdrop-blur outside exempt marketing routes.",
	},
	{
		id: "component-class-overrides",
		title: "Redundant className & slot-padding overrides on Basalt primitives",
		rgArgs: COMPONENT_OVERRIDE_SCAN_ARGS,
		command: buildScanScript([
			{ label: "Component & slot className overrides", rgArgs: COMPONENT_OVERRIDE_SCAN_ARGS },
		]),
		action:
			"Delete redundant bg/border/ring/rounded/shadow/padding classes already owned by Basalt components and slots (also manually review aliased components, spreads, and class helpers); keep only structural layout classes (w-full, flex-1, min-w-0, grid spans).",
	},
	{
		id: "arbitrary-spacing-and-css",
		title: "Arbitrary px/rem hacks, off-4px drift & private Basalt CSS",
		rgArgs: ARBITRARY_SPACING_SCAN_ARGS,
		command: buildScanScript([
			{ label: "Arbitrary & off-4px spacing", rgArgs: ARBITRARY_SPACING_SCAN_ARGS },
			{ label: "Private Basalt CSS & !important", rgArgs: PRIVATE_CSS_SCAN_ARGS },
		]),
		action:
			"Remove private CSS selectors targeting .basalt-*/[data-basalt-*]/[data-slot=*] and owned !important hacks; snap layout spacing to 4px Basalt tokens (4/8/12/16/24/32px), preserving intentional 2px/6px control-internal exceptions.",
	},
	{
		id: "solid-ink-drift",
		title: "Solid button fill tokens misused as text ink (excludes *-foreground)",
		rgArgs: SOLID_INK_SCAN_ARGS,
		command: buildScanScript([
			{ label: "Solid fill tokens used as text ink", rgArgs: SOLID_INK_SCAN_ARGS },
		]),
		action:
			"Confirm zero genuine misuse in UI (never alter valid *-solid-foreground white text on solid fills or documentation strings); replace text-basalt-danger-solid on text/icons with text-basalt-danger.",
	},
	{
		id: "control-border-mismatch",
		title: "Structural border-basalt-border overriding interactive controls",
		rgArgs: CONTROL_BORDER_OVERRIDE_SCAN_ARGS,
		command: buildScanScript([
			{
				label: "Structural border-basalt-border on interactive controls",
				rgArgs: CONTROL_BORDER_OVERRIDE_SCAN_ARGS,
			},
		]),
		action:
			"Delete border-basalt-border overrides on Button, SelectTrigger, Input, Textarea, and Toggle so all sibling controls share --basalt-input uniformly (reserve --basalt-border for cards and structural dividers; use variant='ghost' for secondary toolbar icon buttons and SegmentControl appearance='surface' fullWidth for mode switchers).",
	},
	{
		id: "mobile-shell-safe-areas",
		title: "Mobile viewport traps, ContentIsland overflow, hand-rolled drawers & safe-area gaps",
		rgArgs: MOBILE_VIEWPORT_UNIT_SCAN_ARGS,
		command: buildScanScript([
			{ label: "100vh / h-screen viewport units", rgArgs: MOBILE_VIEWPORT_UNIT_SCAN_ARGS },
			{ label: "ContentIsland overflow overrides", rgArgs: MOBILE_ISLAND_OVERFLOW_SCAN_ARGS },
			{ label: "Fixed bottom bars missing safe-area", rgArgs: MOBILE_FIXED_BOTTOM_SCAN_ARGS },
			{ label: "Hand-rolled left Sheet navigation", rgArgs: MOBILE_HANDROLLED_DRAWER_SCAN_ARGS },
			{ label: "Responsive grids (verify base grid-cols-1)", rgArgs: RESPONSIVE_GRID_SCAN_ARGS },
		]),
		action:
			"Replace h-screen/100vh with dvh, remove unprefixed overflow-* overrides on ContentIsland, migrate hand-rolled left navigation Sheets to SidebarDrawer, wrap long SheetContent bodies in SheetBody, offset custom fixed bottom bars with var(--basalt-safe-bottom), and ensure responsive grids include grid-cols-1.",
	},
];

const SHARED_ZONE_SCOPE_GUARDRAIL =
	'- **Scope & safety guardrails**: Edit ONLY owned application UI—preserve third-party controlled widgets (payment/auth SDKs), chart SVG/canvas internals, exempt marketing/landing compositions (`ai/DESIGN.md`), `<input type="hidden">`, and unrelated external library CSS. Review functional, layout, and state-driven classes before deleting them, and record justified exceptions.';

const SHARED_SCOPE_GUARDRAILS = [
	SHARED_ZONE_SCOPE_GUARDRAIL,
	'- **Preserve form & interaction behavior**: Basalt `<Button>` defaults to `type="button"`, whereas an untyped native `<button>` inside `<form>` defaults to `type="submit"`. Preserve explicit `type="button"` (e.g. Cancel, toggles) and `type="reset"`, map untyped/implicit-submit native form buttons to explicit `type="submit"`, and preserve `name`/`value`, form association, refs, handlers, validation, focus return, and responsive visibility/sizing.',
	"- **Intentional control exceptions**: Basalt's own control-internal `2px`/`6px` micro-geometry (focus offset, 34px `row-y`, concentric `menu-inset`, capsule optical insets) is documented in `ai/DESIGN.md`—do not break internal component tokens.",
];

const SHARED_OFFLINE_AND_AGENTS_RULE = (origin: string) =>
	[
		`- **Idempotent \`AGENTS.md\` / \`CLAUDE.md\` sync**: Fetch \`${origin}/agents.md\` and replace the existing \`<!-- basalt:start -->\` ... \`<!-- basalt:end -->\` block in place (append only if absent; preserve all surrounding rules; flag malformed/duplicate markers). If offline and the fetch fails, use the installed package's \`ai/\` docs, report deferred \`AGENTS.md\` sync, and do not fail the session.`,
	].join("\n");

export function getAgentTriageRules(version = APP_VERSION): readonly AgentTriageRule[] {
	return [
		{
			caseId: "A",
			promptId: "onboard",
			condition:
				"`@nocoo/basalt` is NOT declared in the consuming app's `package.json` (`dependencies`, `devDependencies`, `peerDependencies`, or `optionalDependencies`)",
			targetSection: "Onboard a Project",
			actionSummary:
				"Install `@nocoo/basalt`, read local `ai/` docs, wire styles/providers, and sync `AGENTS.md`.",
		},
		{
			caseId: "B",
			promptId: "upgrade",
			condition: `\`@nocoo/basalt\` is declared and (after resolving/installing) the installed version is \`< v${version}\` (semver) OR owned app UI has confirmed legacy/bare HTML migration work`,
			targetSection: "Upgrade & Self-Audit",
			actionSummary:
				"Upgrade if installed is below target (reconcile local `ai/` docs if newer), migrate bare controls safely, and strip overrides.",
		},
		{
			caseId: "C",
			promptId: "clean-usage",
			condition: `\`@nocoo/basalt\` is declared and the installed version is \`>= v${version}\` with no legacy widget migration needed`,
			targetSection: "Audit & Strip Overrides",
			actionSummary:
				"Run the 6-zone override, corner, spacing, anti-clipping, ink, and mobile Safari audit (or report a clean pass).",
		},
	];
}

export const AGENT_TRIAGE_RULES: readonly AgentTriageRule[] = getAgentTriageRules();

export function getTriageScript(version = APP_VERSION): string {
	return [
		"# 1. Run from the consuming app directory (e.g. repo root or apps/web in a monorepo).",
		"#    Check dependency declaration cleanly across all 4 dependency fields (ignores package name and overrides):",
		`node --input-type=module -e 'import fs from "node:fs"; const p = JSON.parse(fs.readFileSync("package.json", "utf8")); const fields = ["optionalDependencies", "dependencies", "devDependencies", "peerDependencies"]; const hit = fields.find((k) => p[k] && typeof p[k] === "object" && Object.hasOwn(p[k], "@nocoo/basalt")); const spec = hit ? p[hit]["@nocoo/basalt"] : null; console.log("declared:", hit ? (spec === "" ? "*" : spec) : "NONE"); console.log("declaredIn:", hit ?? "NONE"); console.log("react:", p.dependencies?.react ?? p.peerDependencies?.react ?? "NONE");'`,
		"",
		"# 2. If declared, resolve the installed ESM package directory (works with ESM-only exports, hoisting, workspaces & pnpm):",
		`node --input-type=module -e 'import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; let entryDir = ""; try { entryDir = path.dirname(fileURLToPath(import.meta.resolve("@nocoo/basalt"))); } catch {} for (const start of entryDir ? [entryDir, process.cwd()] : [process.cwd()]) { let cur = start; while (true) { for (const f of start === entryDir ? [path.join(cur, "package.json")] : [path.join(cur, "node_modules/@nocoo/basalt/package.json")]) { if (fs.existsSync(f)) { const pkg = JSON.parse(fs.readFileSync(f, "utf8")); if (pkg.name === "@nocoo/basalt") { console.log("installed:", pkg.version, "dir:", path.dirname(f)); process.exit(0); } } } const parent = path.dirname(cur); if (parent === cur) break; cur = parent; } } console.log("installed: NOT_INSTALLED");'`,
		"",
		`# 3. Select the track using declaration presence for A, then INSTALLED semver vs v${version} for B/C (independently of code scans):`,
		"#    - declared: NONE -> Case A (Onboard a Project), even if native HTML controls exist.",
		"#    - declared present but installed: NOT_INSTALLED -> install/resolve workspace dependencies first (preserve optionalDependencies intent if declaredIn is optionalDependencies), then re-run step 2 to get installed semver.",
		`#    - installed < v${version}, OR owned app UI has confirmed bare controls / legacy widgets -> Case B (Upgrade & Self-Audit; skip version bump if installed >= v${version}; if installed > v${version}, reconcile with the installed package's ai/ docs before editing).`,
		`#    - installed >= v${version} with no legacy widget migration -> Case C (Audit & Strip Overrides).`,
	].join("\n");
}

export function getUniversalRouterPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	const rules = getAgentTriageRules(version);
	return [
		`Retrieve Basalt prompts: prefer the consuming app's installed \`<basaltDir>/ai/PROMPTS.md\` if already on \`@nocoo/basalt\` v${version}, otherwise fetch \`${origin}/prompts.md\` (if offline and unavailable locally, ask the user to paste \`Copy prompts.md\`).`,
		"First run '## Agent Situation Triage (Read This First)' from the consuming app directory (supporting monorepos) and select exactly one track in order:",
		...rules.map(
			(r) => `- Case ${r.caseId}: ${r.condition} -> follow ONLY '## ${r.targetSection}'.`,
		),
		"Report which workspace, installed version, and case matched, execute that track end-to-end (preserving explicit button types, form submit/reset, refs, and third-party controls), verify typecheck + build, and summarize changes.",
	].join("\n");
}

export const UNIVERSAL_ROUTER_PROMPT: string = getUniversalRouterPrompt();

const CORNERS_AUDIT_CHECKS = [
	{ label: "Raw Tailwind & arbitrary radii", rgArgs: RAW_RADIUS_SCAN_ARGS },
	{ label: "Radius overrides on Basalt primitives", rgArgs: PRIMITIVE_RADIUS_SCAN_ARGS },
] as const;

const SPACING_AUDIT_CHECKS = [
	{ label: "Arbitrary & off-4px spacing", rgArgs: ARBITRARY_SPACING_SCAN_ARGS },
	{ label: "Component & slot-padding overrides", rgArgs: COMPONENT_OVERRIDE_SCAN_ARGS },
] as const;

const CARDS_AUDIT_CHECKS = [
	{ label: "Border/ring/shadow/bg overrides on LayerCard", rgArgs: CARD_OVERRIDE_SCAN_ARGS },
	{ label: "Overflow wrappers to check for >= 4px clearance", rgArgs: OVERFLOW_WRAPPER_SCAN_ARGS },
] as const;

const SURFACES_AUDIT_CHECKS = [
	{ label: "Solid fill tokens used as text ink", rgArgs: SOLID_INK_SCAN_ARGS },
	{ label: "Raw palettes, shadows & glass", rgArgs: PALETTE_SHADOW_GLASS_SCAN_ARGS },
] as const;

const PRIMITIVES_AUDIT_CHECKS = [
	{ label: "Bare HTML & hand-rolled controls", rgArgs: BARE_CONTROL_SCAN_ARGS },
	{ label: "Component & slot className overrides", rgArgs: COMPONENT_OVERRIDE_SCAN_ARGS },
	{
		label: "Structural border-basalt-border on interactive controls",
		rgArgs: CONTROL_BORDER_OVERRIDE_SCAN_ARGS,
	},
	{ label: "Private Basalt CSS & !important", rgArgs: PRIVATE_CSS_SCAN_ARGS },
] as const;

const MOBILE_AUDIT_CHECKS = [
	{ label: "100vh / h-screen viewport units", rgArgs: MOBILE_VIEWPORT_UNIT_SCAN_ARGS },
	{ label: "ContentIsland overflow overrides", rgArgs: MOBILE_ISLAND_OVERFLOW_SCAN_ARGS },
	{ label: "Fixed bottom bars missing safe-area", rgArgs: MOBILE_FIXED_BOTTOM_SCAN_ARGS },
	{ label: "Hand-rolled left Sheet navigation", rgArgs: MOBILE_HANDROLLED_DRAWER_SCAN_ARGS },
	{ label: "Responsive grids (verify base grid-cols-1)", rgArgs: RESPONSIVE_GRID_SCAN_ARGS },
] as const;

export const DESIGN_CONTRACT_ZONES: readonly DesignContractZone[] = [
	{
		id: "corners",
		title: "Continuous & Concentric Corners",
		badge: "Corners",
		ruleSummary:
			"Let Basalt components own their `superellipse(1.6)` radius and automatic concentric nesting (`--basalt-nested-radius`); never pass raw `rounded-*` overrides onto primitives.",
		good: {
			headline: "Use built-in Basalt radius & concentric nesting",
			points: [
				"Keep `LayerCard` (12px), `Button`/`Input` (8px), compact chips (6px), and capsules (`full`) at their native radius without `className` overrides.",
				'Inner buttons and inputs automatically adapt to 6px inside `padding="sm"` cards and 8px inside `padding="md|lg"` cards via `--basalt-nested-radius`.',
				"For custom layout containers only, use `rounded-basalt-xs/sm/md/lg/xl/full` so `superellipse(1.6)` curvature stays uniform.",
			],
			codeExample: `<LayerCard padding="sm">\n  <Button>Save changes</Button>\n</LayerCard>`,
		},
		bad: {
			headline: "Overriding primitives with raw Tailwind or mismatched radii",
			points: [
				"Passing `rounded-xl` / `rounded-2xl` / `rounded-[14px]` onto `LayerCard`, `Button`, or `Input` breaks `superellipse(1.6)` curvature.",
				"Using the same 12px or 16px radius on both outer card and tight inner items creates pinched, uneven corners.",
				"Adding `rounded-full` without Basalt pill variants loses Dynamic Island `:has()` optical padding.",
			],
			codeExample: `<LayerCard className="rounded-2xl">\n  <Button className="rounded-xl">Save</Button>\n</LayerCard>`,
		},
		auditCommands: CORNERS_AUDIT_CHECKS,
		auditScript: buildScanScript(CORNERS_AUDIT_CHECKS),
		fixPrompt: [
			"Audit every `rounded-*` class in owned application UI for @nocoo/basalt compliance:",
			"```bash",
			buildScanScript(CORNERS_AUDIT_CHECKS),
			"```",
			"1. Delete all `rounded-*` overrides passed onto Basalt primitives (`LayerCard`, `Button`, `LinkButton`, `Input`, `SelectTrigger`, `Textarea`, `DialogContent`, `SheetContent`, `Badge`) so native `superellipse(1.6)` and `--basalt-nested-radius` apply automatically.",
			"2. On custom owned layout wrappers, replace raw Tailwind `rounded-*` with `rounded-basalt-xs/sm/md/lg/xl/full` following concentric math (`R_in = R - g`, or `sm` 6px inside tight 8–12px frames, `md` 8px inside 16–24px frames).",
			SHARED_ZONE_SCOPE_GUARDRAIL,
		].join("\n"),
	},
	{
		id: "spacing",
		title: "4px Spacing Ladder, Proximity & Visible Edges",
		badge: "Spacing",
		ruleSummary:
			"Step layout spacing strictly in 4px multiples (4/8/12/16/24/32px), decrease outer-to-inner, keep within-group < between-group (>= 2:1), and audit total visible whitespace so padding and margins never stack.",
		good: {
			headline: "Outer >= inner, 2:1 proximity, single owner per boundary",
			points: [
				"Page sections 24px (16px on mobile) >= card grids 16×16px >= card body 16px > inner list stacks 12px > label/copy pairs 4–8px.",
				"Use `<LayerCard.Empty />` directly (single boundary) and let `DialogContent` / `SheetContent` own their 16px `flex-col` gap.",
				"Group related heading+content pairs tightly (4–8px) and separate sibling sections cleanly (16–24px).",
			],
			codeExample: `<DialogContent>\n  <DialogHeader>...</DialogHeader>\n  <div className="space-y-basalt-layout">...</div>\n  <DialogFooter>...</DialogFooter>\n</DialogContent>`,
		},
		bad: {
			headline: "Double padding, gap+margin stacking, off-4px drift & flat cadence",
			points: [
				"Nesting `<Empty />` inside `<LayerCard.Body>` (16+24 = 40px double padding) or adding `mt-basalt-layout` inside `DialogContent` (16+16 = 32px stacked).",
				"Overriding slot padding (`p-6` / `px-5` / `py-3` / `sm:p-6`) on `LayerCard.Body`, `LayerCard.Header`, `LayerCard.Footer`, or `DialogContent`.",
				"Using non-4px layout gaps (`space-xs` 2px, `space-md` 6px, `p-[14px]`, `gap-[10px]`) or equal gaps for within-group and between-group (16px == 16px).",
			],
			codeExample: `<LayerCard.Body className="p-6">\n  <Empty className="mt-4" />\n</LayerCard.Body>`,
		},
		auditCommands: SPACING_AUDIT_CHECKS,
		auditScript: buildScanScript(SPACING_AUDIT_CHECKS),
		fixPrompt: [
			"Audit layout spacing, slot padding, and visible edges in owned application UI for @nocoo/basalt compliance:",
			"```bash",
			buildScanScript(SPACING_AUDIT_CHECKS),
			"```",
			"1. Also inspect multiline JSX, compound slots (`LayerCard.Body/Header/Footer/Well`), component aliases, spreads, and class helpers for directional or responsive padding overrides (`p-*`, `px-*`, `py-*`, `ps-*`, `pe-*`, `sm:p-*`).",
			"2. Enforce 4px multiples (`4/8/12/16/24/32px`) via Basalt spacing tokens (`space-sm/lg`, `card-sm/card/card-lg`, `layout-sm/layout/layout-lg/layout-xl`), keeping outer >= inner and within-group < between-group (>= 2:1). Preserve intentional 2px/6px control-internal exceptions.",
			"3. Eliminate double padding and stacked margins: replace `<LayerCard.Body><Empty .../></LayerCard.Body>` with `<LayerCard.Empty .../>`, delete padding overrides on `LayerCard.Body`/`Header`/`Footer`/`DialogContent`, and remove redundant `mt-basalt-layout` on first children inside `DialogContent`/`SheetContent`.",
			SHARED_ZONE_SCOPE_GUARDRAIL,
		].join("\n"),
	},
	{
		id: "cards",
		title: "Card Perimeter, Nesting & Anti-Clipping",
		badge: "Cards",
		ruleSummary:
			"`LayerCard` owns an inward `ring-1 ring-inset` perimeter and suppresses outer drop shadows on nested cards automatically; use `LayerCard.Well` for inner wells and keep >= 4px clearance inside custom overflow wrappers.",
		good: {
			headline: "Use LayerCard + LayerCard.Well cleanly without border/shadow hacks",
			points: [
				"Render `<LayerCard>` with default surface styling — never add `border`, `ring-1`, `bg-white`, or `shadow-md`.",
				"Use `<LayerCard.Well>` for recessed panels inside a card instead of stacking bordered boxes.",
				"When placing a top-level `LayerCard` inside a custom `overflow-hidden` / `overflow-auto` container, include `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
			],
			codeExample: `<LayerCard>\n  <LayerCard.Header>Summary</LayerCard.Header>\n  <LayerCard.Well>Nested details</LayerCard.Well>\n</LayerCard>`,
		},
		bad: {
			headline: "Wrapping cards flush in overflow-hidden or re-painting borders/shadows",
			points: [
				'Wrapping a top-level `<LayerCard>` inside `<div className="overflow-hidden p-0">` slices off outer drop shadows and focus rings along the clipped edge.',
				"Passing `border border-gray-200 shadow-md bg-white` onto `LayerCard` fights its matte elevation tokens and breaks dark mode.",
				"Omitting `min-w-0` on flex/grid parents lets wide children push card edges past scroll boundaries.",
			],
			codeExample: `<div className="overflow-hidden p-0">\n  <LayerCard className="border shadow-md bg-white">...</LayerCard>\n</div>`,
		},
		auditCommands: CARDS_AUDIT_CHECKS,
		auditScript: buildScanScript(CARDS_AUDIT_CHECKS),
		fixPrompt: [
			"Audit every `LayerCard` and `overflow-*` wrapper in owned application UI for @nocoo/basalt anti-clipping compliance:",
			"```bash",
			buildScanScript(CARDS_AUDIT_CHECKS),
			"```",
			"1. Delete all caller `border*`, `ring-*`, `shadow-*`, and `bg-*` overrides on `LayerCard` so its built-in inward `ring-1 ring-inset` perimeter and matte L2/L3 ladder work cleanly in light and dark modes.",
			"2. Convert recessed nested boxes inside cards to `<LayerCard.Well>`, add `min-w-0` on flex/grid card parents, and ensure any custom `overflow-*` wrapper around a top-level `LayerCard` provides `>= 4px` shadow/focus clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
			SHARED_ZONE_SCOPE_GUARDRAIL,
		].join("\n"),
	},
	{
		id: "surfaces",
		title: "Matte Surfaces, Semantic Ink & Zero Glass",
		badge: "Color & Contrast",
		ruleSummary:
			"Separate depth through matte L0–L3 neutral surfaces and WCAG AA semantic ink tokens; never misuse solid button fill tokens as text ink, leak raw Tailwind palettes, or add `backdrop-blur`.",
		good: {
			headline: "Matte L0–L3 surfaces + semantic ink tokens (>= 4.5:1)",
			points: [
				"Use `text-basalt-danger` for validation errors and negative trends (5.18–7.01:1 across L0–L2 light and dark).",
				"Reserve `bg-basalt-danger-solid` + `text-basalt-danger-solid-foreground` strictly for solid buttons and badges.",
				"Use `bg-basalt-background` / `bg-basalt-card` / `bg-basalt-well` and `text-basalt-foreground` / `text-basalt-muted-foreground`.",
			],
			codeExample: `<p role="alert" className="text-basalt-sm text-basalt-danger">\n  Password must be at least 8 characters.\n</p>`,
		},
		bad: {
			headline: "Solid fill tokens as text, raw Tailwind colors, or glassmorphism",
			points: [
				"Using `text-basalt-danger-solid` on text or icons drops contrast on dark `--basalt-card` to 3.65:1 (2.99–3.87:1 across dark surfaces — WCAG AA fail).",
				"Hardcoding `bg-gray-100`, `bg-white`, `text-slate-500`, `text-lime-500`, `text-red-500`, or `shadow-lg` breaks theme switching and dark mode.",
				"Adding `backdrop-blur` / semi-transparent glass panels contradicts Basalt's matte surface contract.",
			],
			codeExample: `<p className="text-basalt-danger-solid bg-slate-100 backdrop-blur-md">\n  Invalid password\n</p>`,
		},
		auditCommands: SURFACES_AUDIT_CHECKS,
		auditScript: buildScanScript(SURFACES_AUDIT_CHECKS),
		fixPrompt: [
			"Audit color tokens, contrast, and surface styling in owned application UI for @nocoo/basalt compliance:",
			"```bash",
			buildScanScript(SURFACES_AUDIT_CHECKS),
			"```",
			"1. Inspect every `text-basalt-*-solid` hit (the pattern intentionally excludes valid `*-solid-foreground` white text on solid fills): replace confirmed text/icon misuse (e.g. `text-basalt-danger-solid`) with semantic ink (`text-basalt-danger`). Ignore documentation strings.",
			"2. Replace raw Tailwind palette colors (`bg-gray-*`, `bg-white`, `text-slate-*`, `text-lime-*`, etc.) with semantic `--basalt-*` tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`), replace raw shadows with `shadow-basalt-*` (or delete when a Basalt component already owns elevation), and remove `backdrop-blur` outside exempt marketing compositions.",
			SHARED_ZONE_SCOPE_GUARDRAIL,
		].join("\n"),
	},
	{
		id: "primitives",
		title: "Use Native Basalt Primitives Without Overrides",
		badge: "Zero Overrides",
		ruleSummary:
			"Reach for `@nocoo/basalt` components first and let them render out of the box—pass only structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans), never visual restyling or bare HTML controls.",
		good: {
			headline: "Compose official primitives cleanly with zero visual overrides",
			points: [
				'Remove redundant `bg-*`, `border-basalt-border` on interactive controls (never downgrade `Button`/`SelectTrigger`/`Toggle` to structural divider borders), default `text-*` colors, `ring-*`, `rounded-*`, `shadow-*`, and focus-ring classes; keep ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans). Prefer `variant="ghost"` for secondary toolbar icon buttons and `<SegmentControl fullWidth appearance="surface" />` for full-width mode switchers.',
				"When pairing `Field` with `Select`, place `Field` inside `Select` wrapping `SelectTrigger` as its direct child so `id`, `aria-invalid`, and `aria-describedby` clone onto the trigger.",
				"Keep zero private CSS overrides targeting `.basalt-*`, `[data-basalt-*]`, or `[data-slot=*]`.",
			],
			codeExample: `<Select value={role} onValueChange={setRole}>\n  <Field label="Role" htmlFor="member-role">\n    <SelectTrigger id="member-role">\n      <SelectValue placeholder="Choose role" />\n    </SelectTrigger>\n  </Field>\n  <SelectContent>\n    <SelectItem value="admin">Admin</SelectItem>\n  </SelectContent>\n</Select>`,
		},
		bad: {
			headline: "Hand-rolling bare `<select>`/`<button>` or piling custom classes on primitives",
			points: [
				"Rendering bare `<select>`, `<input>`, `<button>`, `<dialog>`, or `<table>` bypasses Basalt focus rings, touch targets, ARIA wiring, and dark mode.",
				'Piling `className="h-10 rounded-lg border-gray-300 bg-white px-4 shadow-sm"` onto `Button`/`Input`/`SelectTrigger` breaks component geometry.',
				"Adding private CSS selectors (`.basalt-action { ... } !important`) causes brittle drift on upgrades.",
			],
			codeExample: `<select className="h-10 rounded-lg border border-gray-300 px-3">\n  <option>Admin</option>\n</select>`,
		},
		auditCommands: PRIMITIVES_AUDIT_CHECKS,
		auditScript: buildScanScript(PRIMITIVES_AUDIT_CHECKS),
		fixPrompt: [
			"Audit owned application UI to enforce clean, zero-override @nocoo/basalt primitive usage:",
			"```bash",
			buildScanScript(PRIMITIVES_AUDIT_CHECKS),
			"```",
			"1. Review every bare HTML hit as a candidate: replace owned UI controls with canonical `@nocoo/basalt` primitives (`Select`/`Combobox`/`MultiSelect` for value picking, `DropdownMenu` for action menus, `Tabs` for tab panels, `Input`/`SensitiveInput`, `Textarea`, `Button`/`LinkButton`, `Dialog`/`ConfirmDialog`/`Sheet`, `Table`/`DataTable`, `Progress`/`Meter`, `Field`).",
			"2. Review multiline JSX, compound slots, aliases, and class helpers; delete redundant visual `className` overrides (`bg-*`, default `text-*` colors, `border*`, `ring-*`, `rounded-*`, `shadow-*`, `h-*`, slot `p-*`). Keep ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans).",
			"3. Remove owned private CSS targeting `.basalt-*` / `[data-basalt-*]` / `[data-slot=*]` and owned `!important` hacks.",
			...SHARED_SCOPE_GUARDRAILS,
		].join("\n"),
	},
	{
		id: "mobile",
		title: "Mobile Shell, Safe Areas & Immersive Safari",
		badge: "Mobile & Safari",
		ruleSummary:
			'Let `AppShell` (`layout="responsive"` default), `AppHeader` (`sticky="mobile"` default), direct-child `ContentIsland`, `SidebarDrawer`, `SheetBody`, and `--basalt-safe-*` tokens own mobile scrolling, container margins, and iOS Safari top/bottom immersion without altering `>= 768px` desktop layouts.',
		good: {
			headline: "Viewport-fit cover, L0 root bg, direct ContentIsland, SidebarDrawer & SheetBody",
			points: [
				"Configure `viewport-fit=cover`, light/dark `theme-color` (`#f2f2f2` / `#131313`), `html { background-color: hsl(var(--basalt-background)); }`, and `min-height: 100%` (never hard-lock `height: 100%` or `overflow-x: hidden/clip` on `html`/`body`).",
				"Mount `<ContentIsland>` directly inside `<AppMain>` so Basalt owns responsive outer margins (`8px` mobile inset, `0px` mobile `edge-to-edge`, `12px` desktop) without a manual wrapper `<div>` or unprefixed `overflow-*` override.",
				"Use `SidebarDrawer` for mobile navigation (`hidden md:flex` for desktop rail to avoid Next.js SSR flash), `SheetBody` for scrollable drawers, `dvh` instead of `h-screen`/`100vh`, `grid-cols-1` base on responsive grids, and `var(--basalt-safe-bottom)` on custom fixed bottom bars.",
			],
			codeExample: `<AppShell>\n  <div className="hidden md:flex"><AppSidebar /></div>\n  <SidebarDrawer open={open} onOpenChange={setOpen} returnFocusRef={triggerRef}>\n    <AppSidebar resizable={false} />\n  </SidebarDrawer>\n  <AppMain>\n    <AppHeader leading={<AppHeaderMenuButton ref={triggerRef} className="md:hidden" onClick={() => setOpen(true)} />} />\n    <ContentIsland><Outlet /></ContentIsland>\n  </AppMain>\n</AppShell>`,
		},
		bad: {
			headline: "Fixed workspace traps, hand-rolled drawers, missing safe-area & implicit grids",
			points: [
				'Leaving standard pages in `layout="workspace"` or passing `overflow-auto` to `ContentIsland` blocks Safari toolbar collapse and breaks mobile inset margins.',
				'Hand-rolling `<SheetContent side="left" className="p-0">` without `sm:p-0` or omitting `viewport-fit=cover` / `html` L0 background causes landscape padding frames, clipped sheet footers, and white Safari rubber-band flashes.',
				"Writing `grid sm:grid-cols-2` without `grid-cols-1`, `h-screen` / `100vh`, or `fixed bottom-4` without `var(--basalt-safe-bottom)` causes horizontal overflow and Home Indicator / Safari bar overlap.",
			],
			codeExample: `<AppShell layout="workspace" className="h-screen">\n  <AppMain>\n    <ContentIsland className="overflow-auto">\n      <div className="grid gap-basalt-layout sm:grid-cols-2" />\n    </ContentIsland>\n  </AppMain>\n</AppShell>`,
		},
		auditCommands: MOBILE_AUDIT_CHECKS,
		auditScript: buildScanScript(MOBILE_AUDIT_CHECKS),
		fixPrompt: [
			"Audit mobile (< 768px) layout, safe areas, drawers, and iOS Safari immersion in owned application UI without altering >= 768px desktop layouts:",
			"```bash",
			buildScanScript(MOBILE_AUDIT_CHECKS),
			"```",
			"1. **Viewport & root CSS**: Set `width=device-width, initial-scale=1, viewport-fit=cover` (no `user-scalable=no` / `maximum-scale`) and dual `theme-color` (`#f2f2f2` light / `#131313` dark; Next.js `export const viewport`). Ensure `html { background-color: hsl(var(--basalt-background)); }` and `html, body, #root { min-height: 100%; }` with no `overflow-x: hidden|clip` masking root bugs.",
			'2. **Shell & ContentIsland**: Use default `<AppShell>` (`layout="responsive"`) for normal scrolling screens; keep explicit `layout="workspace"` ONLY on bottom-pinned chat/composer/canvas views. Place `<ContentIsland>` directly inside `<AppMain>` and delete redundant manual outer padding wrapper `<div>`s (if a custom wrapper must remain, keep `min-w-0` and `8px` mobile inset padding for `inset` islands). Remove unprefixed `overflow-*` overrides on `<ContentIsland>` (use `md:overflow-hidden` only for desktop-only split panes).',
			'3. **Sticky header & immersion**: Rely on default `AppHeader` (`sticky="mobile"` — L0 background outside `ContentIsland` matching `theme-color`, L1 `--basalt-card` inside an `edge-to-edge` island). Never stack two headers on immersive reader routes.',
			'4. **Drawers, Sheets & fixed controls**: Replace hand-rolled left navigation `<SheetContent side="left">` with `SidebarDrawer` (and prefer CSS `hidden md:flex` / `md:hidden` over JS-only gating in Next.js SSR). Wrap long sheet content in `<SheetBody>` between `<SheetHeader>` and `<SheetFooter>`. Replace `h-screen`/`100vh` with `dvh`. Offset custom `fixed bottom-*` bars using CSS variables (`bottom-[calc(var(--basalt-space-4)+var(--basalt-safe-bottom))]` or `pb-basalt-safe-bottom` — never deprecated Tailwind `theme()`).',
			"5. **Responsive grids & E2E verification**: Add explicit `grid-cols-1` on every `grid ... (sm|md|lg|xl):grid-cols-*` (with `min-w-0` on text-heavy grid items). In mobile WebKit E2E (`320×568`, `390×844`, `734×343` landscape), assert core content `getBoundingClientRect().right <= innerWidth + 1` (never rely only on `documentElement.scrollWidth` because `[data-basalt-island]` clips overflow), sticky header reachability after scrolling `600px`, drawer/sheet scroll reachability, and `1280×800` desktop parity.",
			SHARED_ZONE_SCOPE_GUARDRAIL,
		].join("\n"),
	},
];

function formatTargetImports(targets: readonly ComponentImportTarget[]): string {
	const grouped = new Map<string, string[]>();
	for (const target of targets) {
		const list = grouped.get(target.importPath) ?? [];
		list.push(target.symbol);
		grouped.set(target.importPath, list);
	}
	return [...grouped.entries()]
		.map(([importPath, symbols]) => `\`${symbols.join(", ")}\` from \`${importPath}\``)
		.join("; ");
}

function buildOnboardPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	return [
		`Onboard this consuming application to @nocoo/basalt (v${version}) and follow the official Basalt design contract end-to-end.`,
		"",
		"## 1. Verify Prerequisites & Install First",
		"- Identify the consuming app directory (repo root or monorepo workspace such as `apps/web`) and its package manager (`bun`, `pnpm`, `npm`, or `yarn`).",
		"- Confirm `react` and `react-dom` are `^19`, then install `@nocoo/basalt` (`DatePicker` and `DataTable` are built-in; install a charting library such as `recharts` only if the app renders charts):",
		"```bash",
		"bun add @nocoo/basalt",
		"# or: npm install @nocoo/basalt",
		"```",
		"",
		"## 2. Read Installed Ground Truth Before Writing Component Code",
		"- Resolve the installed `@nocoo/basalt` directory from the consuming app and read its shipped docs: `ai/registry.json`, `ai/DESIGN.md`, `ai/INTEGRATION.md`, `ai/RECIPES.md`, `ai/PROMPTS.md`, and `ai/USAGE.md` (plus `.d.ts` declarations or sourcemap sources for inline prop details omitted from summary tables).",
		`- When online, raw Markdown endpoints are also available: \`${origin}/llms.txt\`, \`${origin}/setup.md\`, \`${origin}/agents.md\`, \`${origin}/prompts.md\`, \`${origin}/ui/<slug>.md\`, \`${origin}/ui/overview/<category>.md\`, and \`${origin}/templates/<slug>.md\`.`,
		"- Never guess component props, CSS token names, or subpaths from memory; verify every import against `ai/registry.json`.",
		"",
		"## 3. Configure Stylesheet Contract & Root Providers",
		"- Choose ONE stylesheet contract:",
		"  - **Tailwind CSS v4** (put Basalt BEFORE Tailwind):",
		"```css",
		'@import "@nocoo/basalt/styles";',
		'@import "tailwindcss";',
		"```",
		"  - **Standalone CSS (no Tailwind)**:",
		"```ts",
		'import "@nocoo/basalt/styles/standalone";',
		"```",
		'- Optional self-hosted Inter + JetBrains Mono fonts: `import "@nocoo/basalt/fonts.css";`.',
		"- Wrap the app root with `ThemeProvider`, optional `AccentProvider`, `LinkProvider` (when using a client router such as React Router or Next.js `Link` so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` navigate without full reloads), and ONE global `<Toaster />` without an `id`.",
		'- Configure mobile/Safari root metadata & CSS: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`, light/dark `theme-color` (`#f2f2f2` / `#131313`, or Next.js `export const viewport`), `html { background-color: hsl(var(--basalt-background)); }`, and `html, body, #root { min-height: 100%; }`.',
		'- In Next.js App Router, isolate providers and interactive Basalt components inside `"use client"` modules.',
		'- Compose application screens on Basalt\'s matte L0–L3 ladder: `<AppShell>` (defaults to `layout="responsive"`; pass `layout="workspace"` explicitly only for bottom-pinned chat/canvas views) -> `Sidebar` (`hidden md:flex`) + `SidebarDrawer` + `AppHeader` (defaults to `sticky="mobile"` and `titleAs="h1"`; pass `titleAs="span"` whenever `PageHeader` renders the page `<h1>`) + direct-child `<ContentIsland>` (L1, owns responsive outer margins automatically — no manual wrapper `<div>`) -> `LayerCard` (L2) -> `LayerCard.Well`.',
		"",
		"## 4. Mandatory Basalt Design Invariants (Use Primitives Without Overrides)",
		"- **Use Basalt primitives everywhere in owned app UI**: avoid bare `<select>`, `<input>`, `<textarea>`, `<button>`, `<dialog>`, `<table>`, `<progress>`, or custom modals/dropdowns when a Basalt component fits.",
		"- **No visual overrides on primitives**: let Basalt components own their background, inward `ring-1 ring-inset` perimeter, `superellipse(1.6)` radius + concentric `--basalt-nested-radius`, slot padding, and shadow. Pass ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans).",
		"- **Zero glassmorphism or raw palettes**: never use `backdrop-blur`, raw `shadow-sm/md/lg`, or raw Tailwind colors (`bg-gray-*`, `bg-white`, `text-slate-*`, `text-red-*`). Use only `--basalt-*` semantic tokens.",
		"- **Semantic ink vs solid fill**: use `text-basalt-danger` for error/negative text and icons; reserve `bg-basalt-danger-solid` + `text-basalt-danger-solid-foreground` strictly for solid button/badge fills.",
		"- **4px spacing ladder & proximity**: step layout spacing in 4px multiples (`4/8/12/16/24/32px`), outer >= inner, within-group < between-group (>= 2:1); use `<LayerCard.Empty />` directly and never stack `mt-*` inside `DialogContent`/`SheetContent`.",
		"- **Anti-clipping**: prefer `LayerCard.Well` for recessed sections inside a card; when wrapping a top-level `LayerCard` in a custom `overflow-*` container, include `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
		"- **Mobile shell, drawers & safe areas**: use `SidebarDrawer` for mobile navigation, `SheetBody` for scrollable sheets, `dvh` instead of `h-screen`/`100vh`, explicit `grid-cols-1` base on responsive grids, and `--basalt-safe-*` tokens (`pb-basalt-safe-bottom` / `bottom-[calc(var(--basalt-space-4)+var(--basalt-safe-bottom))]`) on custom fixed bottom bars.",
		...SHARED_SCOPE_GUARDRAILS,
		"",
		"## 5. Persist Repo Rules & Verify",
		SHARED_OFFLINE_AND_AGENTS_RULE(origin),
		"- Run TypeScript typecheck, production build, and verify rendered screens in Light mode, Dark mode, and 390px mobile viewport (zero clipped borders/shadows, zero horizontal overflow, working forms/navigation).",
	].join("\n");
}

function buildUpgradeAuditPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	const replacementRows = BARE_CONTROL_REPLACEMENTS.map(
		(row) => `- ${row.rawPattern} -> ${formatTargetImports(row.targets)} — ${row.notes}`,
	);
	const allChecks = [
		{ label: "Bare HTML & hand-rolled controls", rgArgs: BARE_CONTROL_SCAN_ARGS },
		{ label: "Raw palettes, shadows & glass", rgArgs: PALETTE_SHADOW_GLASS_SCAN_ARGS },
		{ label: "Component & slot className overrides", rgArgs: COMPONENT_OVERRIDE_SCAN_ARGS },
		{ label: "Arbitrary & off-4px spacing", rgArgs: ARBITRARY_SPACING_SCAN_ARGS },
		{ label: "Private Basalt CSS & !important", rgArgs: PRIVATE_CSS_SCAN_ARGS },
		{ label: "Solid fill tokens used as text ink", rgArgs: SOLID_INK_SCAN_ARGS },
		{
			label: "Structural border-basalt-border on interactive controls",
			rgArgs: CONTROL_BORDER_OVERRIDE_SCAN_ARGS,
		},
		...MOBILE_AUDIT_CHECKS,
	];

	return [
		`Upgrade this consuming application to @nocoo/basalt (v${version}) when below target and run a complete Basalt compliance self-audit to eliminate bare/hand-rolled controls, redundant CSS overrides, and corner/spacing/contrast drift.`,
		"",
		"## Phase 1 — Upgrade Package & Refresh Ground Truth",
		`- Operate from the consuming app directory (handle monorepos). If installed \`@nocoo/basalt\` is below \`v${version}\`, upgrade it first; if already at \`v${version}\`, skip the version bump; if newer than \`v${version}\`, reconcile with the installed package's \`ai/\` docs before editing.`,
		`- Read installed \`ai/COMPATIBILITY.md\`, \`ai/DESIGN.md\`, \`ai/INTEGRATION.md\`, and \`ai/registry.json\` (or fetch \`${origin}/ui/<slug>.md\` when online).`,
		"- Verify root setup invariants:",
		'  - Tailwind v4 imports `@nocoo/basalt/styles` BEFORE `@import "tailwindcss"` (or uses `@nocoo/basalt/styles/standalone` exclusively).',
		"  - Exactly ONE `<Toaster />` is mounted at the app root (without an `id`).",
		"  - When the app uses a client router, `LinkProvider` is mounted with a `render` adapter so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` avoid full reloads.",
		SHARED_OFFLINE_AND_AGENTS_RULE(origin),
		"",
		"## Phase 2 — Run Deterministic Self-Audit Scans",
		"Run every scan independently from the consuming app directory (never chain `rg` with `&&`, because 0 matches returns exit code 1). Inspect every hit as a candidate and also review multiline JSX, aliased imports, spreads, and class helpers:",
		"```bash",
		buildScanScript(allChecks),
		"```",
		"",
		"## Phase 3 — Eliminate Bare HTML & Hand-Rolled Controls (Owned UI Only)",
		"Inspect every candidate from the bare-control scan and replace owned custom/native controls using exact module subpaths:",
		...replacementRows,
		"- For `Select` + `Field`, place `<Field label=... htmlFor=... error=...>` inside `<Select>` wrapping `<SelectTrigger id=...>` as its direct child (with `<SelectContent>` as `Field`'s sibling) so label activation and `aria-invalid`/`aria-describedby` reach the trigger.",
		...SHARED_SCOPE_GUARDRAILS,
		"",
		"## Phase 4 — Strip Unnecessary CSS Overrides & Redundant Classes",
		"Audit every `className` passed to a Basalt component/slot and every owned stylesheet, then DELETE anything redundant or conflicting:",
		'- **Remove duplicate component styling & border mismatches**: delete caller `bg-*`, default `text-*` colors, `border*` (especially structural `border-basalt-border` passed onto `Button`/`SelectTrigger`/`Input`/`Toggle`, which creates mixed heavy/light sibling borders), `ring-*`, `rounded-*`, `shadow-*`, and focus-ring classes on `LayerCard`, `Button`, `LinkButton`, `Input`, `SelectTrigger`, `Textarea`, `Toggle`, `DialogContent`, `AlertDialogContent`, `SheetContent`, `Badge`, `StatCard`, `Banner`, and `DataTable`. Keep ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans). Use `variant="ghost"` for secondary toolbar icon buttons and `<SegmentControl fullWidth appearance="surface" />` instead of two hand-wired outline buttons.',
		"- **Remove slot-padding overrides & double padding**:",
		"  - Delete padding overrides (`p-*`, `px-*`, `py-*`, `ps-*`, `pe-*`, `sm:p-*`) on `LayerCard.Body`, `LayerCard.Header`, `LayerCard.Footer`, and `DialogContent`.",
		"  - Replace `<LayerCard.Body><Empty ... /></LayerCard.Body>` with `<LayerCard.Empty ... />`.",
		"  - Ensure single-cell `colSpan` empty/loading/error `<TableCell>` elements set `p-0` so `<Empty>` does not double-pad.",
		"  - Remove redundant `mt-basalt-layout` on first-child field/content wrappers inside `DialogContent`, `AlertDialogContent`, and `SheetContent` (they own `flex-col gap-basalt-layout` = 16px).",
		"  - Remove redundant `space-y-basalt-card` overrides on `<SectionRule>`.",
		"- **Delete owned private CSS & `!important` hacks**: remove custom CSS selectors targeting `.basalt-*`, `[data-basalt-*]`, or `[data-slot=*]` and owned `!important` overrides.",
		"- **Remove raw Tailwind palettes, raw shadows, and glassmorphism**: replace `bg-gray-*` / `bg-white` / `text-slate-*` / `text-lime-*` / `text-red-*` / `shadow-sm/md/lg` / `backdrop-blur` with Basalt semantic tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`, `shadow-basalt-*`).",
		"",
		"## Phase 5 — Verify Corners, Spacing, Contrast, Anti-Clipping & Accessibility",
		"- **Continuous & concentric corners**: remove all `rounded-*` overrides on Basalt primitives so `superellipse(1.6)` and `--basalt-nested-radius` apply automatically; custom owned wrappers must use `rounded-basalt-*`.",
		"- **Semantic ink contrast**: verify zero confirmed UI misuse from the solid-ink scan (replace `text-basalt-danger-solid` on text/icons with `text-basalt-danger`; keep valid `text-basalt-*-solid-foreground` white text on solid fills intact).",
		"- **4px spacing ladder & proximity**: verify layout spacing uses 4px multiples (`4/8/12/16/24/32px`), outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack), and within-group < between-group (>= 2:1).",
		"- **Anti-clipping**: replace recessed nested `<LayerCard>` inside `<LayerCard>` with `<LayerCard.Well>`; for any custom `overflow-hidden` / `overflow-auto` wrapper around a top-level `LayerCard`, add `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
		'- **Accessibility**: `AppHeader` defaults to `<h1>` (`titleAs="h1"`); pass `titleAs="span"` whenever `PageHeader` or page content renders the page `<h1>` (exactly one `<h1>` per page). Verify `Label-in-Name` and visible keyboard focus.',
		"- **Mobile shell, drawers & Safari immersion (< 768px without changing >= 768px)**:",
		"  - Ensure `viewport-fit=cover`, light/dark `theme-color` (`#f2f2f2` / `#131313`), `html { background-color: hsl(var(--basalt-background)); }`, and `min-height: 100%` (no root `height: 100%` lock or `overflow-x: hidden|clip` on `html`/`body`).",
		'  - Use default `<AppShell>` (`layout="responsive"`, keeping `layout="workspace"` explicitly only on bottom-pinned chat/composer/canvas views), remove manual outer padding wrapper `<div>`s around direct `<AppMain><ContentIsland>` children, and remove unprefixed `overflow-*` overrides on `<ContentIsland>`.',
		'  - Use default `AppHeader` (`sticky="mobile"` — L0 outside island, L1 inside `edge-to-edge` island; single header on immersive routes), migrate hand-rolled left `<SheetContent side="left">` navigation to `SidebarDrawer`, use `<SheetBody>` for long sheets, replace `h-screen`/`100vh` with `dvh`, add explicit `grid-cols-1` on responsive grids, and offset custom `fixed bottom-*` bars with `var(--basalt-safe-bottom)` (never deprecated Tailwind `theme()`).',
		"",
		"## Phase 6 — Final Verification & Audit Report",
		"1. Re-run the Phase 2 scan script and confirm `SCAN_ERRORS=0` with zero unresolved UI violations.",
		"2. Run the project's lint, TypeScript typecheck, unit tests, and production build; exercise form submission, client navigation, and modal focus return.",
		"3. Visually verify Light mode, Dark mode, `1280×800` desktop parity, and 3 mobile WebKit viewports (`320×568`, `390×844`, `734×343` landscape): assert core content `getBoundingClientRect().right <= innerWidth + 1` (never rely only on `documentElement.scrollWidth` because `[data-basalt-island]` clips overflow), sticky header reachability after scrolling `600px`, and drawer/sheet bottom reachability.",
		"4. Report: (a) source roots scanned, (b) bare/hand-rolled controls replaced (plus justified exceptions), (c) redundant CSS rules and `className` overrides deleted, and (d) contrast/spacing/a11y/mobile Safari fixes verified.",
	].join("\n");
}

function buildCleanUsagePrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	const allZoneChecks = [
		...CORNERS_AUDIT_CHECKS,
		...SPACING_AUDIT_CHECKS,
		...CARDS_AUDIT_CHECKS,
		...SURFACES_AUDIT_CHECKS,
		{ label: "Bare HTML & hand-rolled controls", rgArgs: BARE_CONTROL_SCAN_ARGS },
		{
			label: "Structural border-basalt-border on interactive controls",
			rgArgs: CONTROL_BORDER_OVERRIDE_SCAN_ARGS,
		},
		{ label: "Private Basalt CSS & !important", rgArgs: PRIVATE_CSS_SCAN_ARGS },
		...MOBILE_AUDIT_CHECKS,
	];

	const zoneSummaries = DESIGN_CONTRACT_ZONES.flatMap((zone, index) => [
		`### ${index + 1}. ${zone.title}`,
		`- **DO**: ${zone.good.headline} — ${zone.good.points[0]}`,
		`- **DON'T**: ${zone.bad.headline} — ${zone.bad.points[0]}`,
		"",
	]);

	return [
		`Self-audit and clean up this @nocoo/basalt (v${version}) consumer codebase. Core principle: use official @nocoo/basalt primitives out of the box and remove all unnecessary visual overrides, slot-padding hacks, redundant classes, and hand-rolled controls.`,
		"",
		`Reference contract: installed \`ai/DESIGN.md\` + \`ai/registry.json\` and \`${origin}/prompts\`.`,
		"",
		"## Rules: Keep Layout Classes Only, Strip All Visual Overrides",
		"- **Allowed on Basalt primitives**: structural layout positioning (`w-full`, `flex-1`, `min-w-0`, `shrink-0`, grid/flex placement) and documented component props (`variant`, `size`, `padding`, `divided`, `attached`).",
		"- **Forbidden on Basalt primitives**: redundant `bg-*`, default `text-*` colors, `border*`, `ring-*`, `rounded-*`, `shadow-*`, `backdrop-blur`, arbitrary `p-[*]`/`h-[*]`, directional/responsive slot padding overrides (`LayerCard.Body`/`Header`/`Footer`/`Well`, `DialogContent`), and owned private CSS targeting `.basalt-*` / `[data-basalt-*]` / `[data-slot=*]` or `!important`.",
		...SHARED_SCOPE_GUARDRAILS,
		SHARED_OFFLINE_AND_AGENTS_RULE(origin),
		"",
		"## Run All 6 Zone Scans Independently",
		"Run from the consuming app directory (`SCAN_ERRORS=0` ensures complete coverage across `src/`, `app/`, `pages/`, `components/`, `styles/`), and also review multiline JSX, compound slots, aliases, spreads, and class helpers:",
		"```bash",
		buildScanScript(allZoneChecks),
		"```",
		"",
		"## Zone-by-Zone Do / Don't Checklist",
		...zoneSummaries,
		"## Required Output",
		"1. Apply minimal, behavior-preserving fixes across all 6 zones (do not rewrite business logic or alter >= 768px desktop layouts; preserve form submit/reset, refs, and third-party controls).",
		"2. Re-run the scan script above and verify `SCAN_ERRORS=0` with zero unresolved UI violations.",
		"3. Run typecheck, lint, and build, verify Light/Dark + `1280×800` desktop + mobile WebKit (`320×568`, `390×844`, `734×343` with element `getBoundingClientRect().right <= innerWidth + 1`), then report: source roots scanned, removed overrides/CSS, replaced bare controls (if any), mobile/Safari fixes, and justified exceptions.",
	].join("\n");
}

export function getAgentPrompts(
	origin = DEFAULT_ORIGIN,
	version = APP_VERSION,
): readonly AgentPromptEntry[] {
	return [
		{
			id: "onboard",
			title: "Onboard a Project",
			badge: "First-time setup",
			audience: "New React 19 apps or repositories adopting @nocoo/basalt for the first time",
			summary:
				"Installs `@nocoo/basalt`, wires the stylesheet and root provider contracts, enforces retrieval-over-memory from installed `ai/` docs, and syncs `AGENTS.md` idempotently.",
			whenToUse:
				"Paste at the start of an agent session when introducing Basalt to a greenfield or existing React app.",
			highlights: [
				"Checks React 19 first, installs package, then reads installed ai/ docs",
				"Tailwind v4 & standalone CSS order, ThemeProvider, optional LinkProvider, single Toaster",
				"Zero-override primitive usage, 4px spacing ladder, and anti-clipping defaults",
				"Idempotent AGENTS.md block replacement with offline fallback",
			],
			prompt: buildOnboardPrompt(origin, version),
		},
		{
			id: "upgrade",
			title: "Upgrade & Self-Audit",
			badge: "Migration & hygiene",
			audience: "Existing Basalt consumers upgrading versions or migrating bare HTML controls",
			summary:
				"Upgrades `@nocoo/basalt` when below target, runs root-discovering `rg` scans to replace bare controls (like `<select>` and `<button>`) with exact subpaths, prunes redundant CSS/slot overrides, and preserves form behavior.",
			whenToUse:
				"Paste after bumping @nocoo/basalt or when migrating bare HTML controls and legacy UI drift.",
			highlights: [
				"Monorepo & root-discovering scan() helper (never silently skips chained rg checks)",
				"Exact symbol-to-subpath replacement map validated against ai/registry.json",
				"Preserves explicit Button type='submit', refs, third-party controls, and valid *-solid-foreground",
				"Strips redundant className, slot padding, double padding, raw palettes, and private CSS",
			],
			prompt: buildUpgradeAuditPrompt(origin, version),
		},
		{
			id: "clean-usage",
			title: "Audit & Strip Overrides",
			badge: "Zero-override cleanup",
			audience:
				"Integrators checking that screens use official Basalt controls cleanly without extra CSS/class overrides",
			summary:
				"Focused 6-zone self-audit covering corners, 4px spacing & slot padding, card anti-clipping, matte ink contrast, zero-override primitive usage, and mobile Safari shell/safe-area compliance across all source roots.",
			whenToUse:
				"Paste after an agent generates new UI screens on the current version to strip redundant classes and overrides cleanly.",
			highlights: [
				"Enforces 'layout classes only, zero visual overrides' across Basalt primitives and slots",
				"Covers slot padding, multiline JSX, exact solid-ink matching, and all app roots",
				"Safe refactoring: preserves form submission, third-party widgets, and business logic",
				"Synced 1:1 with the visual Do / Don't breakdown on /prompts",
			],
			prompt: buildCleanUsagePrompt(origin, version),
		},
	];
}

export const AGENT_PROMPTS: readonly AgentPromptEntry[] = getAgentPrompts();

export function getAgentPrompt(id: AgentPromptId): AgentPromptEntry {
	const match = AGENT_PROMPTS.find((entry) => entry.id === id);
	if (!match) {
		throw new Error(`Unknown agent prompt id "${id}"`);
	}
	return match;
}

export function renderPromptsMd(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	const prompts = getAgentPrompts(origin, version);
	const triageRules = getAgentTriageRules(version);
	const routerPrompt = getUniversalRouterPrompt(origin, version);
	const triageRows = triageRules.map(
		(rule) =>
			`| Case ${rule.caseId} | ${rule.condition} | \`## ${rule.targetSection}\` | ${rule.actionSummary} |`,
	);
	const sections = prompts.map((entry) =>
		[
			`## ${entry.title}`,
			"",
			`> **${entry.badge}** — ${entry.summary}`,
			"",
			`<!-- prompt:${entry.id}:start -->`,
			entry.prompt,
			`<!-- prompt:${entry.id}:end -->`,
		].join("\n"),
	);

	return [
		"# Basalt Agent Prompts",
		"",
		`Canonical copy-and-paste prompts for \`@nocoo/basalt\` (v${version}).`,
		`Byte-identical between \`${origin}/prompts.md\` and \`node_modules/@nocoo/basalt/ai/PROMPTS.md\`, and rendered verbatim on \`${origin}/prompts\`.`,
		"",
		"## Agent Situation Triage (Read This First)",
		"",
		"Before editing code, inspect the consuming app and pick **exactly one** track below in order (A -> B -> C). Do not run unrelated tracks.",
		"",
		"| Case | When this applies | Follow section | Goal |",
		"| ---- | ----------------- | -------------- | ---- |",
		...triageRows,
		"",
		"### Triage Detection Script (Monorepo & Hoisting Safe)",
		"",
		"```bash",
		getTriageScript(version),
		"```",
		"",
		`- **Always (all cases)**: Keep \`AGENTS.md\` / \`CLAUDE.md\` synced idempotently with \`${origin}/agents.md\` (or note deferred sync when offline).`,
		"- **Core principle**: Use official `@nocoo/basalt` primitives out of the box without visual `className` overrides (`bg-*`, `border*`, `ring-*`, `rounded-*`, `shadow-*`, slot `p-*`) or owned private `.basalt-*` CSS.",
		"",
		"### Universal One-Click Router Prompt (For Humans)",
		"",
		"<!-- prompt:router:start -->",
		routerPrompt,
		"<!-- prompt:router:end -->",
		"",
		"---",
		"",
		...sections.flatMap((section, index) => (index === 0 ? [section] : ["", "---", "", section])),
		"",
	].join("\n");
}
