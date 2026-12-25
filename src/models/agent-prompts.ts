import { APP_VERSION } from "../lib/version";

export type AgentPromptId = "onboard" | "upgrade" | "clean-usage";

export type DesignContractZoneId = "corners" | "spacing" | "cards" | "surfaces" | "primitives";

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
	auditCommand: string;
	fixPrompt: string;
}

export interface AgentTriageRule {
	caseId: "A" | "B" | "C";
	promptId: AgentPromptId;
	condition: string;
	check: string;
	targetSection: string;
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

export function getAgentTriageRules(version = APP_VERSION): readonly AgentTriageRule[] {
	return [
		{
			caseId: "A",
			promptId: "onboard",
			condition: "`@nocoo/basalt` is NOT listed in `package.json`",
			check: "rg '\"@nocoo/basalt\"' package.json",
			targetSection: "Onboard a Project",
		},
		{
			caseId: "B",
			promptId: "upgrade",
			condition: `\`@nocoo/basalt\` is installed below \`v${version}\` OR repo still has bare HTML controls / legacy migration work`,
			check:
				"node -p \"require('./node_modules/@nocoo/basalt/package.json').version\" && rg -c '<(select|option|dialog)\\b' src/",
			targetSection: "Upgrade & Self-Audit",
		},
		{
			caseId: "C",
			promptId: "clean-usage",
			condition: `Already on \`@nocoo/basalt\` \`v${version}\` — auditing newly written screens for redundant overrides, corners, spacing, or clipping`,
			check: "node -p \"require('./node_modules/@nocoo/basalt/package.json').version\"",
			targetSection: "Audit & Strip Overrides",
		},
	];
}

export const AGENT_TRIAGE_RULES: readonly AgentTriageRule[] = getAgentTriageRules();

export function getUniversalRouterPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	return [
		`Fetch ${origin}/prompts.md (or read node_modules/@nocoo/basalt/ai/PROMPTS.md if @nocoo/basalt v${version} is already installed).`,
		"First run the 'Agent Situation Triage' check at the top of that document to classify this repository:",
		`- Case A (@nocoo/basalt not in package.json) -> follow ONLY '## Onboard a Project' (<!-- prompt:onboard:start -->).`,
		`- Case B (@nocoo/basalt < v${version}, or bare HTML controls / migration needed) -> follow ONLY '## Upgrade & Self-Audit' (<!-- prompt:upgrade:start -->).`,
		`- Case C (already on @nocoo/basalt v${version}, cleaning up UI overrides) -> follow ONLY '## Audit & Strip Overrides' (<!-- prompt:clean-usage:start -->).`,
		`State which case matched and why, execute that section end-to-end (plus sync AGENTS.md from ${origin}/agents.md), verify typecheck + build, and summarize changes.`,
	].join("\n");
}

export const UNIVERSAL_ROUTER_PROMPT: string = getUniversalRouterPrompt();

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

export const DESIGN_CONTRACT_ZONES: readonly DesignContractZone[] = [
	{
		id: "corners",
		title: "Continuous & Concentric Corners",
		badge: "Corners",
		ruleSummary:
			"Let Basalt components own their superellipse(1.6) radius and automatic concentric nesting (--basalt-nested-radius); never pass raw rounded-* overrides onto primitives.",
		good: {
			headline: "Use built-in Basalt radius & concentric nesting",
			points: [
				"Keep LayerCard (12px), Button/Input (8px), compact chips (6px), and capsules (full) at their native radius without className overrides.",
				"Inner buttons and inputs automatically adapt to 6px inside padding='sm' cards and 8px inside padding='md|lg' cards via --basalt-nested-radius.",
				"For custom containers only, use rounded-basalt-xs/sm/md/lg/xl/full so superellipse(1.6) curvature stays uniform.",
			],
			codeExample: `<LayerCard padding="sm">\n  <Button>Save changes</Button>\n</LayerCard>`,
		},
		bad: {
			headline: "Overriding primitives with raw Tailwind or mismatched radii",
			points: [
				"Passing rounded-xl / rounded-2xl / rounded-[14px] onto LayerCard, Button, or Input breaks superellipse(1.6) curvature.",
				"Using the same 12px or 16px radius on both outer card and tight inner items creates pinched, uneven corners.",
				"Adding rounded-full without Basalt pill variants loses Dynamic Island :has() optical padding.",
			],
			codeExample: `<LayerCard className="rounded-2xl">\n  <Button className="rounded-xl">Save</Button>\n</LayerCard>`,
		},
		auditCommand:
			"rg -n 'rounded-(none|xs|sm|md|lg|xl|2xl|3xl|\\[)' src/ && rg -n '<(LayerCard|Button|Input|SelectTrigger|DialogContent|Badge)\\b[^>]*rounded-' src/",
		fixPrompt: [
			"Audit every `rounded-*` class in this repository for @nocoo/basalt compliance:",
			"1. Run: `rg -n 'rounded-(none|xs|sm|md|lg|xl|2xl|3xl|\\[)' src/` and `rg -n '<(LayerCard|Button|Input|SelectTrigger|DialogContent|Badge)\\b[^>]*rounded-' src/`.",
			"2. Delete all `rounded-*` overrides passed onto Basalt primitives (`LayerCard`, `Button`, `Input`, `SelectTrigger`, `DialogContent`, `Badge`) so native `superellipse(1.6)` and `--basalt-nested-radius` concentric nesting apply automatically.",
			"3. On custom layout wrappers, replace raw Tailwind `rounded-*` with `rounded-basalt-xs/sm/md/lg/xl/full` following concentric math (`R_in = R - g`, or `sm` 6px inside tight 8–12px frames, `md` 8px inside 16–24px frames).",
		].join("\n"),
	},
	{
		id: "spacing",
		title: "4px Spacing Ladder, Proximity & Visible Edges",
		badge: "Spacing",
		ruleSummary:
			"Step strictly in 4px multiples (4/8/12/16/24/32px), decrease outer-to-inner, keep within-group < between-group (>= 2:1), and audit total visible whitespace so padding and margins never stack.",
		good: {
			headline: "Outer >= inner, 2:1 proximity, single owner per boundary",
			points: [
				"Page sections 24px (16px on mobile) >= card grids 16×16px >= card body 16px > inner list stacks 12px > label/copy pairs 4–8px.",
				"Use <LayerCard.Empty /> directly (single boundary) and let DialogContent / SheetContent own their 16px flex-col gap.",
				"Group related heading+content pairs tightly (4–8px) and separate sibling sections cleanly (16–24px).",
			],
			codeExample: `<DialogContent>\n  <DialogHeader>...</DialogHeader>\n  <div className="space-y-basalt-layout">...</div>\n  <DialogFooter>...</DialogFooter>\n</DialogContent>`,
		},
		bad: {
			headline: "Double padding, gap+margin stacking, off-4px drift & flat cadence",
			points: [
				"Nesting <Empty /> inside <LayerCard.Body> (16+24 = 40px double padding) or adding mt-basalt-layout inside DialogContent (16+16 = 32px stacked).",
				"Overriding slot padding (p-6 / px-5 / py-3) on LayerCard.Body, LayerCard.Header, or DialogContent.",
				"Using non-4px layout gaps (space-xs 2px, space-md 6px, p-[14px], gap-[10px]) or equal gaps for within-group and between-group (16px == 16px).",
			],
			codeExample: `<LayerCard.Body className="p-6">\n  <Empty className="mt-4" />\n</LayerCard.Body>`,
		},
		auditCommand:
			"rg -n '(p|px|py|pt|pb|m|mx|my|mt|mb|gap|space-y|space-x)-(\\[[0-9]|0\\.5|1\\.5|2\\.5|3\\.5)|basalt-space-(xs|md)' src/",
		fixPrompt: [
			"Audit layout spacing and visible edges across this repository for @nocoo/basalt compliance:",
			"1. Run: `rg -n '(p|px|py|pt|pb|m|mx|my|mt|mb|gap|space-y|space-x)-(\\[[0-9]|0\\.5|1\\.5|2\\.5|3\\.5)|basalt-space-(xs|md)' src/` and inspect every `LayerCard.Body`, `DialogContent`, `SheetContent`, and `SectionRule` usage.",
			"2. Enforce 4px multiples (`4/8/12/16/24/32px`) using Basalt spacing tokens (`space-sm/lg`, `card-sm/card/card-lg`, `layout-sm/layout/layout-lg/layout-xl`); keep outer >= inner and within-group < between-group (>= 2:1).",
			"3. Eliminate double padding and stacked margins: replace `<LayerCard.Body><Empty .../></LayerCard.Body>` with `<LayerCard.Empty .../>`, delete padding overrides on `LayerCard.Body`/`Header`/`Footer`, and remove redundant `mt-basalt-layout` on first children inside `DialogContent`/`SheetContent` (which already apply `flex-col gap-basalt-layout`).",
		].join("\n"),
	},
	{
		id: "cards",
		title: "Card Perimeter, Nesting & Anti-Clipping",
		badge: "Cards",
		ruleSummary:
			"LayerCard owns an inward ring-1 ring-inset perimeter and suppresses drop shadows on nested cards automatically; use LayerCard.Well for inner wells and keep >= 4px clearance inside custom overflow wrappers.",
		good: {
			headline: "Use LayerCard + LayerCard.Well cleanly without border/shadow hacks",
			points: [
				"Render <LayerCard> with default surface styling — never add border, ring-1, bg-white, or shadow-md.",
				"Use <LayerCard.Well> for recessed panels inside a card instead of stacking bordered boxes.",
				"When placing a top-level LayerCard inside a custom overflow-hidden / overflow-auto container, include min-w-0 and >= 4px clearance (-m-basalt-space-sm p-basalt-space-sm or p-basalt-space-sm).",
			],
			codeExample: `<LayerCard>\n  <LayerCard.Header>Summary</LayerCard.Header>\n  <LayerCard.Well>Nested details</LayerCard.Well>\n</LayerCard>`,
		},
		bad: {
			headline: "Wrapping cards flush in overflow-hidden or re-painting borders/shadows",
			points: [
				"Wrapping a top-level <LayerCard> inside <div className='overflow-hidden p-0'> slices off outer drop shadows and focus rings along the clipped edge.",
				"Passing border border-gray-200 shadow-md bg-white onto LayerCard fights its matte elevation tokens and breaks dark mode.",
				"Omitting min-w-0 on flex/grid parents lets wide children push card edges past scroll boundaries.",
			],
			codeExample: `<div className="overflow-hidden p-0">\n  <LayerCard className="border shadow-md bg-white">...</LayerCard>\n</div>`,
		},
		auditCommand:
			"rg -n '<LayerCard\\b[^>]*className=[^>]*\\b(border|ring-|shadow-|bg-)' src/ && rg -n 'overflow-(hidden|auto|x-auto|y-auto)' src/",
		fixPrompt: [
			"Audit every `LayerCard` and `overflow-*` wrapper in this repository for @nocoo/basalt anti-clipping compliance:",
			"1. Run: `rg -n '<LayerCard\\b[^>]*className=[^>]*\\b(border|ring-|shadow-|bg-)' src/` and inspect every `overflow-hidden` / `overflow-auto` container wrapping a `LayerCard`.",
			"2. Delete all caller `border*`, `ring-*`, `shadow-*`, and `bg-*` overrides on `LayerCard` so its built-in inward `ring-1 ring-inset` perimeter and matte L2/L3 ladder work cleanly in light and dark modes.",
			"3. Convert recessed nested boxes inside cards to `<LayerCard.Well>`, add `min-w-0` on flex/grid card parents, and ensure any custom `overflow-*` wrapper around a top-level `LayerCard` provides `>= 4px` shadow/focus clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
		].join("\n"),
	},
	{
		id: "surfaces",
		title: "Matte Surfaces, Semantic Ink & Zero Glass",
		badge: "Color & Contrast",
		ruleSummary:
			"Separate depth through matte L0–L3 neutral surfaces and WCAG AA semantic ink tokens; never mix solid button fills into text, raw Tailwind palettes, or backdrop-blur.",
		good: {
			headline: "Matte L0–L3 surfaces + semantic ink tokens (>= 4.5:1)",
			points: [
				"Use text-basalt-danger for validation errors and negative trends (5.18–7.01:1 in both themes).",
				"Reserve bg-basalt-danger-solid and bg-basalt-primary strictly for solid button/badge backgrounds paired with white foreground text.",
				"Use bg-basalt-background / bg-basalt-card / bg-basalt-well and text-basalt-foreground / text-basalt-muted-foreground.",
			],
			codeExample: `<p role="alert" className="text-basalt-sm text-basalt-danger">\n  Password must be at least 8 characters.\n</p>`,
		},
		bad: {
			headline: "Solid fill tokens as text, raw Tailwind colors, or glassmorphism",
			points: [
				"Using text-basalt-danger-solid on text or icons drops dark-mode contrast to 2.99–3.87:1 (WCAG AA fail).",
				"Hardcoding bg-gray-100, text-slate-500, text-red-500, or shadow-lg breaks theme switching and dark mode.",
				"Adding backdrop-blur / semi-transparent glass panels contradicts Basalt's matte surface contract.",
			],
			codeExample: `<p className="text-basalt-danger-solid bg-slate-100 backdrop-blur-md">\n  Invalid password\n</p>`,
		},
		auditCommand:
			"rg -n 'text-basalt-[a-z-]+-solid\\b|(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|shadow-(xs|sm|md|lg|xl|2xl)|backdrop-blur' src/",
		fixPrompt: [
			"Audit color tokens, contrast, and surface styling in this repository for @nocoo/basalt compliance:",
			"1. Run: `rg -n 'text-basalt-[a-z-]+-solid\\b' src/` and replace every text/icon match (e.g. `text-basalt-danger-solid`) with its semantic ink token (`text-basalt-danger`).",
			"2. Run: `rg -n '(bg|text|border|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-[0-9]|shadow-(xs|sm|md|lg|xl|2xl)|backdrop-blur' src/`.",
			"3. Replace every raw palette color with semantic `--basalt-*` tokens (`bg-basalt-*`, `text-basalt-*`, `border-basalt-*`), replace raw shadows with `shadow-basalt-*` (or delete when a Basalt component already owns elevation), and remove all `backdrop-blur` glassmorphism.",
		].join("\n"),
	},
	{
		id: "primitives",
		title: "Use Native Basalt Primitives Without Overrides",
		badge: "Zero Overrides",
		ruleSummary:
			"Reach for @nocoo/basalt components first and let them render out of the box—pass only structural layout classes (w-full, flex-1, min-w-0, grid spans), never visual restyling or bare HTML controls.",
		good: {
			headline: "Compose official primitives cleanly with zero visual overrides",
			points: [
				"Use Select, Combobox, MultiSelect, Input, SensitiveInput, Field, Button, LinkButton, Dialog, DataTable, Tabs, and Empty directly.",
				"Pass only documented variants/props (variant, size, padding, divided, attached) plus layout positioning classes when required.",
				"Keep zero private CSS overrides targeting .basalt-*, [data-basalt-*], or [data-slot=*].",
			],
			codeExample: `<Field label="Role" htmlFor="member-role">\n  <Select value={role} onValueChange={setRole}>...</Select>\n</Field>`,
		},
		bad: {
			headline: "Hand-rolling bare <select>/<button> or piling custom classes on primitives",
			points: [
				"Rendering bare <select>, <input>, <button>, <dialog>, or <table> bypasses Basalt focus rings, touch targets, ARIA wiring, and dark mode.",
				"Piling className='h-10 rounded-lg border-gray-300 bg-white px-4 shadow-sm hover:bg-gray-50' onto Button/Input/SelectTrigger breaks component geometry.",
				"Adding private CSS selectors (.basalt-action { ... } !important) causes brittle drift on every minor upgrade.",
			],
			codeExample: `<select className="h-10 rounded-lg border border-gray-300 px-3">\n  <option>Admin</option>\n</select>`,
		},
		auditCommand:
			"rg -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\\b' src/ && rg -n '(\\.basalt-|\\[data-basalt-|\\[data-slot=|!important)' src/ --glob '*.css'",
		fixPrompt: [
			"Audit this repository to enforce clean, zero-override @nocoo/basalt primitive usage:",
			"1. Scan for bare HTML controls: `rg -n '<(select|option|input|textarea|button|dialog|table|progress|meter)\\b' src/` and replace every native UI control with its canonical `@nocoo/basalt` primitive (`Select`/`Combobox`/`MultiSelect`, `Input`/`SensitiveInput`, `Textarea`, `Button`/`LinkButton`, `Dialog`/`ConfirmDialog`/`Sheet`, `Table`/`DataTable`, `Progress`/`Meter`, `Field`).",
			"2. Scan for extra `className` overrides on Basalt primitives: `rg -n '<(LayerCard|Button|Input|Select|SelectTrigger|Textarea|DialogContent|SheetContent|Badge|StatCard|Field|TabsContent|Empty|Banner|DataTable)\\b[^>]*className=' src/` and DELETE every visual override (`bg-*`, `text-*` default colors, `border*`, `ring-*`, `rounded-*`, `shadow-*`, `h-*`, `px-*`/`py-*`/`p-*`). Keep ONLY structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans).",
			"3. Scan CSS files (`rg -n '(\\.basalt-|\\[data-basalt-|\\[data-slot=|!important)' src/ --glob '*.css'`) and remove all private style overrides targeting Basalt internals.",
		].join("\n"),
	},
];

function buildOnboardPrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	return [
		`Onboard this project to @nocoo/basalt (v${version}) and follow the official Basalt design contract end-to-end.`,
		"",
		"## 1. Read Ground Truth Before Writing Code (Retrieval-Over-Memory)",
		"- Read installed package docs first: `node_modules/@nocoo/basalt/ai/registry.json`, `ai/DESIGN.md`, `ai/INTEGRATION.md`, `ai/RECIPES.md`, `ai/PROMPTS.md`, and `ai/USAGE.md`.",
		`- If fetching online docs, use raw Markdown endpoints instead of scraping HTML: \`${origin}/llms.txt\`, \`${origin}/setup.md\`, \`${origin}/agents.md\`, \`${origin}/prompts.md\`, \`${origin}/ui/<slug>.md\`, \`${origin}/ui/overview/<category>.md\`, and \`${origin}/templates/<slug>.md\`.`,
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
		"## 4. Mandatory Basalt Design Invariants (Use Primitives Without Overrides)",
		"- **Use Basalt primitives everywhere**: never hand-roll `<select>`, `<input>`, `<textarea>`, `<button>`, `<dialog>`, `<table>`, `<progress>`, or custom modals/dropdowns when a Basalt component exists.",
		"- **No visual overrides on primitives**: let Basalt components own their background, border/ring, radius (`superellipse(1.6)` + concentric `--basalt-nested-radius`), padding, and shadow. Only pass structural layout classes (`w-full`, `flex-1`, `min-w-0`, grid spans).",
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
		`Upgrade this project to @nocoo/basalt (v${version}) and run a complete Basalt compliance self-audit to eliminate bare/hand-rolled controls, redundant CSS overrides, and corner/spacing/contrast drift.`,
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
		"## Phase 5 — Verify Corners, Spacing, Contrast & Anti-Clipping",
		"- **Continuous & concentric corners**: remove all `rounded-*` overrides on Basalt primitives so `superellipse(1.6)` and `--basalt-nested-radius` apply automatically; custom wrappers must use `rounded-basalt-*`.",
		"- **Semantic ink contrast**: confirm `rg -n 'text-basalt-[a-z-]+-solid\\b' src/` returns **0** matches (use `text-basalt-danger`, never `text-basalt-danger-solid` for text/icons).",
		"- **4px spacing ladder & proximity**: verify layout spacing uses 4px multiples (`4/8/12/16/24/32px`), outer >= inner (`ContentIsland` >= section >= grid >= card >= inner stack), and within-group gaps are strictly smaller than between-group gaps (>= 2:1). Replace non-optical `space-xs` (2px) and `space-md` (6px) in page layouts with `space-sm` (4px) or `space-lg` (8px).",
		"- **Anti-clipping**: replace nested `<LayerCard>` inside `<LayerCard>` with `<LayerCard.Well>` where recessed styling fits; for any custom `overflow-hidden` / `overflow-auto` wrapper around a top-level `LayerCard`, add `min-w-0` and `>= 4px` clearance (`-m-basalt-space-sm p-basalt-space-sm` or `p-basalt-space-sm`).",
		"- **Accessibility**: verify exactly one `<h1>` per page (`AppHeader` defaults to `span`), accessible labels match visible text (`Label-in-Name`), and keyboard focus rings remain visible.",
		"",
		"## Phase 6 — Final Verification & Audit Report",
		"1. Re-run all 5 `rg` scans from Phase 2 and confirm zero unresolved violations.",
		"2. Run the project's lint, TypeScript typecheck, unit tests, and production build.",
		"3. Visually verify Light mode, Dark mode, and 390px mobile viewport (zero clipped card borders/shadows, zero horizontal overflow).",
		"4. Report a concise summary listing: (a) bare/hand-rolled controls replaced, (b) redundant CSS rules and `className` overrides deleted, and (c) corner/spacing/contrast/a11y fixes verified.",
	].join("\n");
}

function buildCleanUsagePrompt(origin = DEFAULT_ORIGIN, version = APP_VERSION): string {
	const zoneLines = DESIGN_CONTRACT_ZONES.flatMap((zone, index) => [
		`### ${index + 1}. ${zone.title}`,
		`- **DO**: ${zone.good.headline} — ${zone.good.points[0]}`,
		`- **DON'T**: ${zone.bad.headline} — ${zone.bad.points[0]}`,
		`- **Self-audit scan**: \`${zone.auditCommand}\``,
		"",
	]);

	return [
		`Self-audit and clean up this @nocoo/basalt (v${version}) consumer codebase. Core principle: use official @nocoo/basalt primitives out of the box and remove all unnecessary visual overrides, redundant classes, and hand-rolled controls.`,
		"",
		`Reference contract: \`node_modules/@nocoo/basalt/ai/DESIGN.md\` and \`${origin}/prompts\`.`,
		"",
		"## Rules: Keep Layout Classes Only, Strip All Visual Overrides",
		"- **Allowed on Basalt primitives**: structural layout positioning (`w-full`, `flex-1`, `min-w-0`, `shrink-0`, grid/flex placement) and documented component props (`variant`, `size`, `padding`, `divided`, `attached`).",
		"- **Forbidden on Basalt primitives**: redundant `bg-*`, default `text-*` colors, `border*`, `ring-*`, `rounded-*`, `shadow-*`, `backdrop-blur`, arbitrary `p-[*]`/`h-[*]`, slot padding overrides (`LayerCard.Body`/`Header`/`Footer`, `DialogContent`), and private CSS selectors targeting `.basalt-*` / `[data-basalt-*]` / `[data-slot=*]` or `!important`.",
		"",
		"## Zone-by-Zone Self-Audit & Correction Checklist",
		...zoneLines,
		"## Required Output",
		"1. Apply minimal, behavior-preserving fixes across all 5 zones (do not rewrite business logic).",
		"2. Re-run every zone scan above and verify zero remaining violations.",
		"3. Run typecheck, lint, and build, then report a concise diff summary of removed overrides and replaced bare controls.",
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
				"Zero-override primitive usage, 4px spacing ladder, and anti-clipping defaults",
			],
			prompt: buildOnboardPrompt(origin, version),
		},
		{
			id: "upgrade",
			title: "Upgrade & Self-Audit",
			badge: "Migration & hygiene",
			audience: "Existing Basalt consumers upgrading versions or cleaning up AI-generated UI drift",
			summary:
				"Upgrades @nocoo/basalt, runs deterministic rg self-audits to eliminate bare HTML controls (like raw <select>), prunes redundant CSS overrides and extra className props, and verifies corners, spacing, contrast, and anti-clipping.",
			whenToUse:
				"Paste after bumping @nocoo/basalt or whenever a screen drifts away from Basalt tokens, spacing, or native primitives.",
			highlights: [
				"Copy-paste rg scans to catch bare <select>/<input>/<button>/<dialog> & hand-rolled widgets",
				"Deterministic pruning of redundant className overrides, slot padding, double padding, and !important CSS",
				"Zero text-basalt-*-solid ink check, concentric corners, 4px spacing & anti-clipping rules",
				"Structured audit report covering replaced controls and removed CSS",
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
				"Focused 5-zone self-audit and auto-correction prompt covering corners, 4px spacing/visible edges, card nesting/anti-clipping, matte surfaces/ink contrast, and zero-override primitive usage.",
			whenToUse:
				"Paste after an agent generates new UI screens to strip redundant Tailwind classes, fix corner/spacing overrides, and ensure native Basalt primitives are used untouched.",
			highlights: [
				"Enforces 'layout classes only, zero visual overrides' across all Basalt primitives",
				"Dedicated scans & fixes for Corners, 4px Spacing, Card Anti-Clipping, Matte Ink, and Bare Controls",
				"Safe refactoring: strips redundant styling without changing application business logic",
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
			`| Case ${rule.caseId} | ${rule.condition} | \`${rule.check}\` | \`## ${rule.targetSection}\` (\`<!-- prompt:${rule.promptId}:start -->\`) |`,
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
		`Synced verbatim between \`${origin}/prompts\`, \`${origin}/prompts.md\`, and \`node_modules/@nocoo/basalt/ai/PROMPTS.md\`.`,
		"",
		"## Agent Situation Triage (Read This First)",
		"",
		"Before editing code, inspect this repository and pick **exactly one** track below. Do not run unrelated tracks.",
		"",
		"| Case | When this applies | Quick check | Follow section |",
		"| ---- | ----------------- | ----------- | -------------- |",
		...triageRows,
		"",
		`- **Always (all cases)**: Verify \`AGENTS.md\` / \`CLAUDE.md\` contains the current \`<!-- basalt:start -->\` ... \`<!-- basalt:end -->\` block from \`${origin}/agents.md\`.`,
		"- **Core principle across all cases**: Use official `@nocoo/basalt` primitives out of the box without extra visual `className` overrides (`bg-*`, `border*`, `ring-*`, `rounded-*`, `shadow-*`, slot `p-*`) or private `.basalt-*` CSS.",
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
