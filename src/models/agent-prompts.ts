import { APP_VERSION } from "../lib/version";

export type AgentPromptId = "onboard" | "upgrade";

export interface BareControlReplacement {
	rawPattern: string;
	basaltComponent: string;
	importPath: string;
	notes: string;
}

export interface CssPruningCheck {
	id: string;
	title: string;
	command: string;
	action: string;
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

export const BARE_CONTROL_REPLACEMENTS: readonly BareControlReplacement[] = [
	{
		rawPattern: "<select>, <option>, custom dropdown",
		basaltComponent: "Select / Combobox / MultiSelect",
		importPath: "@nocoo/basalt/components/select",
		notes: "Use Select for single pick, Combobox for searchable pick, MultiSelect for tags.",
	},
	{
		rawPattern: "<input>, password, search, date",
		basaltComponent: "Input / SensitiveInput / InputGroup / DatePicker",
		importPath: "@nocoo/basalt/components/input",
		notes: "Pair with Field and Label (htmlFor) so errors wire aria-invalid and aria-describedby.",
	},
	{
		rawPattern: "checkbox / radio / toggle / range",
		basaltComponent: "Checkbox / RadioGroup / Switch / Slider",
		importPath: "@nocoo/basalt/components/checkbox",
		notes: "Never build custom clickable divs with role='switch' or bare <input type='checkbox'>.",
	},
	{
		rawPattern: "<textarea>",
		basaltComponent: "Textarea",
		importPath: "@nocoo/basalt/components/textarea",
		notes: "Supports natural growth, autoResize, and shared error/focus states.",
	},
	{
		rawPattern: "<button>, action <a>, segmented tabs",
		basaltComponent: "Button / LinkButton / SegmentControl / ToggleGroup",
		importPath: "@nocoo/basalt/components/button",
		notes: "Mount LinkProvider at app root so LinkButton routes internally without full reloads.",
	},
	{
		rawPattern: "<dialog>, fixed inset-0 modal/drawer",
		basaltComponent: "Dialog / AlertDialog / ConfirmDialog / Sheet",
		importPath: "@nocoo/basalt/components/dialog",
		notes: "DialogContent & SheetContent own flex-col gap-basalt-layout (16px) and focus trapping.",
	},
	{
		rawPattern: "<table>, custom data grid",
		basaltComponent: "Table / DataTable / TablePager",
		importPath: "@nocoo/basalt/components/data-table",
		notes:
			"Built-in sorting, filtering, selection, pagination, and single-layer empty/error states.",
	},
	{
		rawPattern: "<progress>, <meter>, custom bar",
		basaltComponent: "Progress / Meter",
		importPath: "@nocoo/basalt/components/progress",
		notes: "Meets WCAG SC 1.4.11 contrast in both light and dark modes.",
	},
	{
		rawPattern: "Hand-rolled empty / loading / alert box",
		basaltComponent: "Empty (LayerCard.Empty) / Skeleton / Banner / toast()",
		importPath: "@nocoo/basalt/components/empty",
		notes: "Mount one global <Toaster /> at app root without an id.",
	},
];

export const CSS_PRUNING_CHECKS: readonly CssPruningCheck[] = [
	{
		id: "bare-html-controls",
		title: "Bare HTML & hand-rolled controls",
		command:
			"rg -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\\b|role=\"(listbox|combobox|dialog|alertdialog|menu|tablist|switch)\"|fixed inset-0' src/",
		action:
			"Replace every bare form/overlay/table element with the matching @nocoo/basalt primitive.",
	},
	{
		id: "palette-shadow-glass",
		title: "Raw Tailwind palettes, shadows & glassmorphism",
		command:
			"rg -n '(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|shadow-(xs|sm|md|lg|xl|2xl)|backdrop-blur' src/",
		action:
			"Replace with bg-basalt-*/text-basalt-*/border-basalt-*/shadow-basalt-* tokens and remove backdrop-blur.",
	},
	{
		id: "component-class-overrides",
		title: "Redundant className overrides on Basalt primitives",
		command:
			"rg -n '<(LayerCard|Button|Input|Select|SelectTrigger|Textarea|DialogContent|SheetContent|Badge|StatCard|Field|TabsContent|Empty|Banner|DataTable)\\b[^>]*className=' src/",
		action:
			"Delete redundant bg/border/ring/rounded/shadow/padding classes already owned by the component; keep only layout positioning (e.g. w-full, flex-1, min-w-0).",
	},
	{
		id: "arbitrary-and-private-css",
		title: "Arbitrary px/rem hacks & private CSS targeting Basalt internals",
		command:
			"rg -n '(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|gap|space-y|space-x|rounded|text|h|w)-\\[[0-9]' src/ && rg -n '(\\.basalt-|\\[data-basalt-|\\[data-slot=|!important)' src/ --glob '*.css'",
		action:
			"Remove private CSS overrides and !important hacks; snap spacing to 4px Basalt tokens (4/8/12/16/24/32px).",
	},
	{
		id: "solid-ink-drift",
		title: "Solid button fill tokens misused as text ink",
		command: "rg -n 'text-basalt-[a-z-]+-solid\\b' src/",
		action:
			"Must be 0 matches: replace text-basalt-danger-solid (3.4:1 dark fail) with text-basalt-danger (>= 5.18:1).",
	},
];

function buildOnboardPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	return [
		`Onboard this project to @nocoo/basalt (v${version}) and follow the official Basalt design contract end-to-end.`,
		"",
		"## 1. Read Ground Truth Before Writing Code (Retrieval-Over-Memory)",
		`- Read installed package docs first: \`node_modules/@nocoo/basalt/ai/registry.json\`, \`ai/DESIGN.md\`, \`ai/INTEGRATION.md\`, \`ai/RECIPES.md\`, and \`ai/USAGE.md\`.`,
		`- If fetching online docs, use raw Markdown endpoints instead of scraping HTML: \`${origin}/llms.txt\`, \`${origin}/setup.md\`, \`${origin}/agents.md\`, \`${origin}/ui/<slug>.md\`, \`${origin}/ui/overview/<category>.md\`, and \`${origin}/templates/<slug>.md\`.`,
		"- Never guess component props, CSS token names, or subpaths from memory; verify every import against `ai/registry.json`.",
		"",
		"## 2. Install & Wire Stylesheets",
		"- Install `@nocoo/basalt` (requires React 19; `DatePicker` and `DataTable` are built-in; install `recharts` only if rendering charts):",
		"```bash",
		"bun add @nocoo/basalt",
		"# or: npm install @nocoo/basalt",
		"```",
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
		"",
		"## 3. Mount Root Providers & App Shell",
		"- Wrap the app root with `ThemeProvider`, optional `AccentProvider`, `LinkProvider` (bridging React Router or Next.js `Link` so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` never hard-reload), and ONE global `<Toaster />` without an `id`.",
		'- In Next.js App Router, isolate providers and interactive Basalt components inside `"use client"` modules.',
		'- Compose application layouts using Basalt\'s matte L0–L3 island ladder: `AppShell` (`layout="responsive"`) -> `Sidebar` + `AppHeader` (`titleAs="span"` when a `PageHeader` renders the page `<h1>`) + `ContentIsland` (L1) -> `LayerCard` (L2) -> `LayerCard.Well` (nested L1/L3).',
		"",
		"## 4. Mandatory Basalt Design Invariants",
		"- **Use Basalt primitives everywhere**: never hand-roll `<select>`, `<input>`, `<textarea>`, `<button>`, `<dialog>`, `<table>`, `<progress>`, or custom modals/dropdowns when a Basalt component exists.",
		"- **Zero glassmorphism or raw palettes**: never use `backdrop-blur`, raw `shadow-sm/md/lg`, or raw Tailwind colors (`bg-gray-*`, `text-slate-*`, `text-red-*`). Use only `--basalt-*` tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`, `shadow-basalt-*`).",
		"- **Semantic ink vs solid fill**: use `text-basalt-danger` for error/negative text and icons; reserve `bg-basalt-danger-solid` strictly for solid button fills with white text.",
		"- **4px spacing ladder & proximity**: start at `4px` and step by multiples of 4 (`4/8/12/16/24/32px`); outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack); keep within-group gaps strictly tighter than between-group gaps (>= 2:1); never double-pad (`LayerCard.Empty`, not `LayerCard.Body > Empty`) or stack `gap + margin-top`.",
		"- **Anti-clipping**: prefer `LayerCard.Well` for recessed sections inside a card; if wrapping a top-level `LayerCard` in a custom `overflow-*` container, include `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
		"",
		"## 5. Persist Repo Rules & Verify",
		`- Fetch \`${origin}/agents.md\` and append its \`<!-- basalt:start -->\` ... \`<!-- basalt:end -->\` block into this repository's \`AGENTS.md\` (or \`CLAUDE.md\`).`,
		"- Run TypeScript typecheck, production build, and verify rendered screens in Light mode, Dark mode, and 390px mobile viewport with zero horizontal overflow.",
	].join("\n");
}

function buildUpgradeAuditPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	const replacementRows = BARE_CONTROL_REPLACEMENTS.map(
		(row) =>
			`- ${row.rawPattern} -> \`${row.basaltComponent}\` (\`${row.importPath}\`) — ${row.notes}`,
	);
	const scanCommands = CSS_PRUNING_CHECKS.flatMap((check) => [`# ${check.title}`, check.command]);

	return [
		`Upgrade this project to @nocoo/basalt (v${version}) and run a complete Basalt compliance self-audit to eliminate bare/hand-rolled controls, redundant CSS overrides, and spacing/contrast drift.`,
		"",
		"## Phase 1 — Upgrade Package & Refresh Ground Truth",
		`- Upgrade \`@nocoo/basalt\` to the latest release and inspect \`node_modules/@nocoo/basalt/ai/COMPATIBILITY.md\`, \`ai/DESIGN.md\`, \`ai/INTEGRATION.md\`, and \`ai/registry.json\` (or fetch \`${origin}/ui/<slug>.md\`).`,
		"- Verify root setup invariants:",
		'  - Tailwind v4 imports `@nocoo/basalt/styles` BEFORE `@import "tailwindcss"` (or uses `@nocoo/basalt/styles/standalone` exclusively).',
		"  - Exactly ONE `<Toaster />` is mounted at the app root (without an `id`).",
		"  - `LinkProvider` is mounted so `Link`, `LinkButton`, `Breadcrumbs`, and `SidebarItem` use client-side routing.",
		`  - Refresh the \`<!-- basalt:start -->\` ... \`<!-- basalt:end -->\` block in \`AGENTS.md\` / \`CLAUDE.md\` from \`${origin}/agents.md\`.`,
		"",
		"## Phase 2 — Run Deterministic Self-Audit Scans",
		"Run every scan below against your application source (`src/` or `app/`) before editing, and fix every genuine violation:",
		"```bash",
		...scanCommands,
		"```",
		"",
		"## Phase 3 — Eliminate Bare HTML & Hand-Rolled Controls",
		"Inspect every hit from the bare-control scan and replace custom/native implementations with canonical Basalt primitives:",
		...replacementRows,
		"- Keep `<form>` semantics intact, wrap form controls in `<Field label=... htmlFor=... error=...>`, and ensure every error message binds `aria-invalid` and `aria-describedby`.",
		'- Only retain native `<input type="hidden">` or file inputs encapsulated inside `FileDropzone`.',
		"",
		"## Phase 4 — Strip Unnecessary CSS Overrides & Redundant Classes",
		"Audit every `className` passed to a Basalt component and every application stylesheet, then DELETE anything redundant or conflicting:",
		"- **Remove duplicate component styling**: delete caller `bg-*`, `text-*` (default color), `border*`, `ring-*`, `rounded-*`, `shadow-*`, and focus-ring classes on `LayerCard`, `Button`, `Input`, `SelectTrigger`, `Textarea`, `DialogContent`, `SheetContent`, `Badge`, `StatCard`, `Banner`, and `DataTable`. Keep only layout-level classes (`w-full`, `flex-1`, `min-w-0`, grid spans).",
		"- **Remove slot-padding overrides & double padding**:",
		"  - Never pass padding overrides (`p-*`, `px-*`, `py-*`) onto `LayerCard.Body`, `LayerCard.Header`, `LayerCard.Footer`, or `DialogContent`.",
		"  - Replace `<LayerCard.Body><Empty ... /></LayerCard.Body>` with `<LayerCard.Empty ... />`.",
		"  - Ensure single-cell `colSpan` empty/loading/error `<TableCell>` elements set `p-0` so `<Empty>` does not double-pad.",
		"  - Remove redundant `mt-basalt-layout` on first-child field/content wrappers inside `DialogContent`, `AlertDialogContent`, and `SheetContent` (they now own `flex-col gap-basalt-layout` = 16px).",
		"  - Remove redundant `space-y-basalt-card` overrides on `<SectionRule>`.",
		"- **Delete private CSS & `!important` hacks**: remove custom CSS selectors targeting `.basalt-*`, `[data-basalt-*]`, or `[data-slot=*]`, and delete `!important` overrides.",
		"- **Remove raw Tailwind palettes, raw shadows, and glassmorphism**: replace `bg-gray-*` / `text-slate-*` / `text-red-*` / `shadow-sm/md/lg` / `backdrop-blur` with Basalt tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`, `shadow-basalt-*`).",
		"",
		"## Phase 5 — Verify Design Contract, Contrast, Spacing & Anti-Clipping",
		"- **Semantic ink contrast**: confirm `rg -n 'text-basalt-[a-z-]+-solid\\b' src/` returns **0** matches (use `text-basalt-danger`, never `text-basalt-danger-solid` for text/icons).",
		"- **4px spacing ladder & proximity**: verify layout spacing uses 4px multiples (`4/8/12/16/24/32px`), outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack), and within-group gaps are strictly smaller than between-group gaps (>= 2:1). Replace non-optical `space-xs` (2px) and `space-md` (6px) in page layouts with `space-sm` (4px) or `space-lg` (8px).",
		"- **Anti-clipping**: replace nested `<LayerCard>` inside `<LayerCard>` with `<LayerCard.Well>` where recessed styling fits; for any custom `overflow-hidden` / `overflow-auto` wrapper around a top-level `LayerCard`, add `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
		"- **Accessibility**: verify exactly one `<h1>` per page (`AppHeader` defaults to `span`), accessible labels match visible text (`Label-in-Name`), and keyboard focus rings remain visible.",
		"",
		"## Phase 6 — Final Verification & Audit Report",
		"1. Re-run all 5 `rg` scans from Phase 2 and confirm zero unresolved violations.",
		"2. Run the project's lint, TypeScript typecheck, unit tests, and production build.",
		"3. Visually verify Light mode, Dark mode, and 390px mobile viewport (zero clipped card borders/shadows, zero horizontal overflow).",
		"4. Report a concise summary listing: (a) bare/hand-rolled controls replaced, (b) redundant CSS rules and `className` overrides deleted, and (c) contrast/spacing/a11y fixes verified.",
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
				"Installs @nocoo/basalt, wires the stylesheet and root provider contracts, enforces retrieval-over-memory from ai/registry.json, and saves repo rules into AGENTS.md.",
			whenToUse:
				"Paste at the start of an agent session when introducing Basalt to a greenfield or existing React app.",
			highlights: [
				"Tailwind v4 & standalone CSS stylesheet order",
				"ThemeProvider, AccentProvider, LinkProvider, and single root Toaster",
				"Retrieval-over-memory via ai/registry.json and .md endpoints",
				"Matte L0–L3 island shell, 4px spacing ladder, and anti-clipping defaults",
			],
			prompt: buildOnboardPrompt(origin, version),
		},
		{
			id: "upgrade",
			title: "Upgrade & Self-Audit",
			badge: "Migration & hygiene",
			audience: "Existing Basalt consumers upgrading versions or cleaning up AI-generated UI drift",
			summary:
				"Upgrades @nocoo/basalt, runs deterministic rg self-audits to eliminate bare HTML controls (like raw <select>), prunes redundant CSS overrides and extra className props, and verifies contrast, spacing, and anti-clipping.",
			whenToUse:
				"Paste after bumping @nocoo/basalt or whenever a screen drifts away from Basalt tokens, spacing, or native primitives.",
			highlights: [
				"Copy-paste rg scans to catch bare <select>/<input>/<button>/<dialog> & hand-rolled widgets",
				"Deterministic pruning of redundant className overrides, slot padding, double padding, and !important CSS",
				"Zero text-basalt-*-solid ink check, 4px spacing & proximity audit, and card anti-clipping rules",
				"Structured audit report covering replaced controls and removed CSS",
			],
			prompt: buildUpgradeAuditPrompt(origin, version),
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
		`# Basalt Agent Prompts`,
		"",
		`Canonical copy-and-paste prompts for \`@nocoo/basalt\` (v${version}).`,
		`Synced verbatim between \`${origin}/prompts\`, \`${origin}/prompts.md\`, and \`node_modules/@nocoo/basalt/ai/PROMPTS.md\`.`,
		"",
		`For persistent repository rules (\`<!-- basalt:start -->\` block for \`AGENTS.md\` / \`CLAUDE.md\`), see \`${origin}/agents.md\`.`,
		"",
		...sections.flatMap((section, index) => (index === 0 ? [section] : ["", "---", "", section])),
		"",
	].join("\n");
}
