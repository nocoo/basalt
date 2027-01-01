import { describe, expect, it } from "vitest";
import {
	auditCategories,
	auditDesignCss,
	auditDesignSource,
	dashboardPageFiles,
} from "./design-audit";

describe("design audit rules (without scanning the repository)", () => {
	it("applies application controls and surface ownership to standalone templates", () => {
		const issues = auditDesignSource(
			"src/templates/Example.tsx",
			'<button>Save</button><LayerCard className="p-basalt-card" />',
		);
		expect(issues.map((issue) => issue.rule)).toEqual(
			expect.arrayContaining(["use-library-control", "card-padding-prop"]),
		);
	});
	it("enforces tokens and accepts compliant standalone template composition", () => {
		expect(
			auditDesignSource("src/templates/Example.tsx", '<div className="p-4 rounded-xl" />').map(
				(issue) => issue.rule,
			),
		).toEqual(expect.arrayContaining(["spacing-token", "radius-token"]));
		expect(
			auditDesignSource(
				"src/templates/Example.tsx",
				'<main data-basalt-surface-root=""><LayerCard padding="none"><LayerCard.Header>Title</LayerCard.Header><LayerCard.Body><Button>Save</Button></LayerCard.Body></LayerCard></main>',
			),
		).toEqual([]);
	});
	it("enforces control spacing ownership on application pages", () => {
		const source = '<Button className="px-6 py-3 rounded-xl text-sm h-12 duration-200" />';
		expect(
			auditDesignSource("src/pages/FormsPage.tsx", source).map((issue) => issue.rule),
		).toContain("control-spacing-owner");
	});
	it("rejects structural border-basalt-border overrides on interactive controls", () => {
		const issues = auditDesignSource(
			"src/components/FilterBar.tsx",
			'<Button variant="outline" className="border-basalt-border">Tags</Button><Toggle variant="outline" className="border-basalt-border" />',
		);
		expect(issues.filter((issue) => issue.rule === "control-border-owner")).toHaveLength(2);
		expect(
			auditDesignSource(
				"src/components/FilterBar.tsx",
				'<Button variant="outline">Tags</Button><div className="border-t border-basalt-border" />',
			),
		).toEqual([]);
	});
	it("keeps selected state separate from decorative and disabled fills", () => {
		const issues = auditDesignSource(
			"choice.tsx",
			'<button className="aria-pressed:bg-basalt-accent data-[state=active]:bg-muted aria-selected:bg-basalt-muted"/>',
		);
		expect(issues).toHaveLength(3);
		expect(issues.every((issue) => issue.rule === "selection-token")).toBe(true);
		expect(
			auditDesignSource(
				"choice.tsx",
				'<button className="bg-basalt-muted aria-pressed:bg-basalt-selected data-[state=checked]:bg-basalt-primary"/>',
			),
		).toEqual([]);
	});
	it("rejects raw spacing, radius, type, hover and fixed action overrides", () => {
		const issues = auditDesignSource(
			"example.tsx",
			'<Button className="p-4 rounded-xl text-[13px] hover:bg-primary/80 h-[32px] duration-200" style={{padding: 12}}>Save</Button>',
		);
		expect(new Set(issues.map((issue) => issue.rule))).toEqual(
			new Set([
				"spacing-token",
				"radius-token",
				"type-token",
				"hover-token",
				"relative-geometry",
				"motion-token",
				"intrinsic-action-size",
				"inline-design-override",
			]),
		);
	});
	it.each([
		"text-basalt-code",
		"text-basalt-2xl",
		"text-basalt-4xl",
		"text-basalt-5xl",
		"text-basalt-6xl",
		"text-basalt-7xl",
		"text-basalt-8xl",
		"text-basalt-9xl",
		"text-basalt-10xl",
		"md:text-basalt-2xl",
		"sm:text-basalt-base",
		"md:text-basalt-md",
		"!text-basalt-2xl",
		"text-basalt-code!",
	])("rejects noncanonical typography: %s", (token) => {
		expect(auditDesignSource("example.tsx", `<span className="${token}"/>`)).toEqual([
			{ file: "example.tsx", rule: "type-token", value: token },
		]);
	});
	it("allows the seven canonical sizes and the scoped 404 display exemption", () => {
		expect(
			auditDesignSource(
				"example.tsx",
				'<div className="text-basalt-xs text-basalt-sm text-basalt-md text-basalt-base text-basalt-lg text-basalt-xl text-basalt-3xl text-basalt-foreground file:text-basalt-base focus:text-basalt-base"/>',
			),
		).toEqual([]);
		expect(
			auditDesignSource(
				"src/pages/NotFound.tsx",
				'<div className="text-basalt-10xl md:text-basalt-10xl text-basalt-4xl"/>',
			),
		).toEqual([{ file: "src/pages/NotFound.tsx", rule: "type-token", value: "text-basalt-4xl" }]);
	});
	it("allows semantic roles, four steps, natural geometry and data coordinates", () => {
		expect(
			auditDesignSource(
				"example.tsx",
				'<div className="p-basalt-space-lg gap-basalt-space-xs rounded-basalt-md text-basalt-base w-[20rem]"><Button size="sm">Save</Button><svg><rect x={12} height={42}/></svg></div>',
			),
		).toEqual([]);
	});

	it("rejects text-basalt-*-solid ink tokens while allowing solid-foreground and semantic ink", () => {
		const issues = auditDesignSource(
			"error.tsx",
			'<p className="text-basalt-danger-solid hover:text-basalt-warning-solid text-basalt-success-solid/80"/>',
		);
		expect(issues).toEqual([
			{ file: "error.tsx", rule: "solid-ink-token", value: "text-basalt-danger-solid" },
			{ file: "error.tsx", rule: "solid-ink-token", value: "hover:text-basalt-warning-solid" },
			{ file: "error.tsx", rule: "solid-ink-token", value: "text-basalt-success-solid/80" },
		]);
		expect(
			auditDesignSource(
				"error.tsx",
				'<button className="bg-basalt-danger-solid text-basalt-danger-solid-foreground text-basalt-on-solid text-basalt-on-solid/80 border-basalt-danger-solid"/><p className="text-basalt-danger text-basalt-success"/>',
			),
		).toEqual([]);
	});

	it("flags raw Tailwind elevation utilities and backdrop blur while allowing basalt shadow tokens", () => {
		expect(
			auditDesignSource(
				"overlay.tsx",
				'<div className="shadow-lg backdrop-blur-md shadow-basalt-floating"/>',
			),
		).toEqual([
			{ file: "overlay.tsx", rule: "elevation-token", value: "shadow-lg" },
			{ file: "overlay.tsx", rule: "elevation-token", value: "backdrop-blur-md" },
		]);
		expect(
			auditDesignSource(
				"overlay.tsx",
				'<div className="shadow-basalt-floating shadow-basalt-modal shadow-basalt-solid"/>',
			),
		).toEqual([]);
	});
	it("checks CSS declarations and explicit component categories", () => {
		expect(
			auditDesignCss(
				"example.css",
				".sample { padding: 12px; font-size: 1rem; border-radius: 6px; transition: all 200ms; }",
			),
		).toHaveLength(4);
		expect(
			auditDesignCss(
				"example.css",
				".sample { padding: var(--basalt-space-lg); font-size: var(--basalt-text-base); border-radius: var(--basalt-radius-md); }",
			),
		).toEqual([]);
		expect(
			auditCategories(
				["button", "new-control"],
				"Root module inventory: `button` Graphic primitives",
			),
		).toEqual([{ file: "DESIGN.md", rule: "component-category", value: "new-control" }]);
	});
	it("exempts the landing route CSS from spacing, radius and type tokens only", () => {
		const source =
			".landing-hero { padding: clamp(152px, 13vw, 196px); font-size: 94px; border-radius: 1.25rem; transition: all 200ms; }";
		expect(auditDesignCss("src/styles/landing.css", source).map((issue) => issue.rule)).toEqual([
			"motion-token",
		]);
		expect(auditDesignCss("src/styles/other.css", source).map((issue) => issue.rule)).toEqual([
			"spacing-token",
			"type-token",
			"radius-token",
			"motion-token",
		]);
	});
	it("allows all card and layout tiers without widening the control scale", () => {
		expect(
			auditDesignSource(
				"layout.tsx",
				'<div className="p-basalt-card-xl gap-basalt-layout-xl space-y-basalt-layout-lg mx-basalt-card-sm pb-basalt-safe-bottom pt-basalt-safe-top"/>',
			),
		).toEqual([]);
		expect(
			auditDesignSource("layout.tsx", '<div className="gap-basalt-space-xl"/>').map(
				(issue) => issue.rule,
			),
		).toEqual(["spacing-token"]);
	});
	it("enforces mobile shell, responsive grid base, and dvh guardrails", () => {
		const issues = auditDesignSource(
			"src/templates/Sample.tsx",
			'<div className="min-h-screen"><ContentIsland className="overflow-auto"><div className="grid gap-basalt-layout sm:grid-cols-2" /><div className="grid gap-basalt-space-lg" /></ContentIsland></div>',
		);
		expect(issues.map((issue) => issue.rule)).toEqual(
			expect.arrayContaining([
				"viewport-height-unit",
				"island-overflow-owner",
				"responsive-grid-base",
			]),
		);
		expect(issues.filter((issue) => issue.rule === "responsive-grid-base")).toHaveLength(2);
		expect(
			auditDesignSource(
				"src/templates/Sample.tsx",
				'<div className="min-h-dvh"><ContentIsland className="md:overflow-hidden"><div className="grid grid-cols-1 gap-basalt-layout sm:grid-cols-2" /><div className="grid gap-basalt-layout" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))" }} /><div className="grid grid-flow-col auto-cols-fr gap-basalt-space-sm" /><div className="basalt-stat-grid grid gap-basalt-layout" /><span className="grid size-5 place-items-center" /><div className="xl:grid xl:grid-cols-2" /></ContentIsland></div>',
			),
		).toEqual([]);
	});
	it("rejects important, responsive and arbitrary property repairs", () => {
		const issues = auditDesignSource(
			"repair.tsx",
			'<Button className="md:h-8! !p-3 [padding:12px] leading-[20px]" />',
		);
		expect(new Set(issues.map((issue) => issue.rule))).toEqual(
			new Set(["intrinsic-action-size", "spacing-token", "inline-design-override", "type-token"]),
		);
		expect(
			auditDesignSource(
				"repair.tsx",
				'<Input className="pr-[calc(var(--basalt-space-lg)+12px)]"/>',
			).map((issue) => issue.rule),
		).toContain("spacing-token");
	});
	it("derives template requirements from dashboard routes, not independent pages", () => {
		expect(
			dashboardPageFiles(`
const Overview = lazy(() => import("./pages/ui/Overview"));
const Landing = lazy(() => import("./pages/Landing"));
const Page = () => <Routes>
  <Route path="/" element={routeElement(Landing)} />
  <Route element={<Suspense><DashboardLayout /></Suspense>}>
    <Route path="/ui" element={routeElement(Overview)} />
  </Route>
</Routes>;`),
		).toEqual(["src/pages/ui/Overview.tsx"]);
	});
	it("rejects duplicate page owners even with token-based styling", () => {
		const source = '<main className="min-h-screen"><PageHeader title="Overview" /></main>';
		expect(auditDesignSource("src/pages/Overview.tsx", source, true).map((i) => i.rule)).toEqual([
			"page-template-owner",
			"nested-page-viewport",
			"page-template-owner",
			"page-template-missing",
		]);
		expect(
			auditDesignSource(
				"src/pages/Overview.tsx",
				'<ShowcasePage title="Overview" className="p-basalt-space-lg" />',
				true,
			).map((i) => i.rule),
		).toContain("page-template-inset");
	});
	it("rejects recreated cards and duplicated slot spacing", () => {
		const source = `<ShowcasePage title="Overview">
<div className="rounded-basalt-lg bg-basalt-card p-basalt-space-lg">Card</div>
<LayerCard className="space-y-basalt-space-lg bg-basalt-secondary p-basalt-space-lg">
  <LayerCard.Header>Title</LayerCard.Header>
  <LayerCard.Body className="mt-basalt-space-lg">Body</LayerCard.Body>
</LayerCard>
<select/><textarea/><button/><input/>
<Input className="px-basalt-space-lg"/>
</ShowcasePage>`;
		expect(
			new Set(auditDesignSource("src/pages/Overview.tsx", source, true).map((i) => i.rule)),
		).toEqual(
			new Set([
				"use-layer-card",
				"card-surface-owner",
				"card-padding-prop",
				"card-slot-spacing",
				"use-library-control",
				"control-spacing-owner",
				"container-spacing-role",
			]),
		);
	});
	it("rejects disclosure repairs and compact padding used as a surface inset", () => {
		const source = `<>
<details><summary>Example code</summary></details>
<div className="bg-basalt-secondary py-basalt-space-lg"><nav>Sections</nav></div>
<CollapsibleTrigger className="px-basalt-card">Details</CollapsibleTrigger>
<CollapsibleContent><LayerCard.Body>Content</LayerCard.Body></CollapsibleContent>
<LayerCard.Body className="p-0"><CodeBlock>source</CodeBlock></LayerCard.Body>
<CodeHighlighted className="rounded-none border-0" code="source"/>
</>`;
		expect(
			new Set(auditDesignSource("src/pages/Doc.tsx", source).map((issue) => issue.rule)),
		).toEqual(
			new Set([
				"use-library-disclosure",
				"container-spacing-role",
				"disclosure-header-owner",
				"disclosure-inset-owner",
				"self-inset-content",
				"card-slot-spacing",
				"code-frame-owner",
			]),
		);
		expect(
			auditDesignSource(
				"src/pages/Doc.tsx",
				`<LayerCard>
<LayerCard.Header asChild><CollapsibleTrigger>Code</CollapsibleTrigger></LayerCard.Header>
<CollapsibleContent unstyled><CodeHighlighted attached code="source"/></CollapsibleContent>
</LayerCard>`,
			),
		).toEqual([]);
	});
	it("allows slot composition, hidden inputs, chart geometry and non-JSX code samples", () => {
		expect(
			auditDesignSource(
				"src/pages/Overview.tsx",
				`
const sample = "<button>Example source text</button>";
const Page = () => <ShowcasePage title="Overview">
<LayerCard><LayerCard.Header>Title</LayerCard.Header>
<LayerCard.Body className="space-y-basalt-space-lg"><Input/><Button>Save</Button></LayerCard.Body>
</LayerCard><input type="file" className="sr-only"/><input type="hidden"/>
<svg><rect height={40}/></svg></ShowcasePage>;`,
				true,
			),
		).toEqual([]);
		expect(
			auditDesignSource("src/pages/PalettePage.tsx", '<button data-accent-choice="rose"/>'),
		).toEqual([]);
		expect(
			auditDesignSource("src/pages/NewPage.tsx", '<button data-accent-choice="rose"/>').map(
				(i) => i.rule,
			),
		).toEqual(["use-library-control"]);
	});
});
