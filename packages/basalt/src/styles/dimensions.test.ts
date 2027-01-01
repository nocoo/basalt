import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SIDEBAR_DEFAULT_WIDTH_PX } from "../components/sidebar";

const tokens = readFileSync("packages/basalt/src/styles/tokens.css", "utf8");
const tailwind = readFileSync("packages/basalt/src/styles/tailwind.css", "utf8");
const standalone = readFileSync("packages/basalt/src/styles/standalone.css", "utf8");

describe("dimension token contract", () => {
	it("places package imports before the embedded Tailwind source scan", () => {
		expect(
			tailwind.startsWith(
				'@layer theme, base, components, utilities;\n@import "./tokens.css";\n@import "./base.css";\n@source "../**/*.js";',
			),
		).toBe(true);
		expect(tailwind).not.toContain("biome-ignore");
	});

	it("maps the core text scale to seven canonical tiers in both entrypoints", () => {
		for (const css of [tokens, standalone]) {
			for (const [name, value] of Object.entries({
				xs: "0.6875rem",
				sm: "0.75rem",
				md: "0.8125rem",
				base: "0.875rem",
				lg: "0.9375rem",
				xl: "1.125rem",
				"3xl": "1.5rem",
			})) {
				expect(css).toContain(`--basalt-text-${name}: ${value};`);
			}
			const smallAction = css.match(/\.basalt-action-sm \{([^}]+)\}/)?.[1];
			expect(smallAction).toContain("font-size: var(--basalt-text-md)");
			const largeAction = css.match(/\.basalt-action-lg \{([^}]+)\}/)?.[1];
			expect(largeAction).toContain("font-size: var(--basalt-text-lg)");
		}
	});
	it("gives banners panel insets without enlarging their controls", () => {
		for (const css of [tokens, standalone]) {
			const block = css.match(/\.basalt-banner \{([^}]+)\}/)?.[1];
			expect(block).toContain("padding: var(--basalt-space-panel-y) var(--basalt-space-panel-x)");
		}
	});
	it("sizes default actions and borderless rows to 34px without enlarging body copy", () => {
		for (const css of [tokens, standalone]) {
			expect(css).toContain("--basalt-leading-action: calc(24 / 14)");
			expect(css).toContain("--basalt-line-row: 1.375rem");
			expect(css).toContain("--basalt-line-body: 1.25rem");
			expect(css).toContain("--basalt-size-menu-row: var(--basalt-size-control)");
		}
		expect(tailwind).toContain("--leading-basalt-row: var(--basalt-line-row)");
		for (const file of [
			"utils/navigation.ts",
			"utils/overlay.ts",
			"components/command-palette.tsx",
		]) {
			expect(readFileSync(`packages/basalt/src/${file}`, "utf8"), file).toContain(
				"leading-basalt-row",
			);
		}
		expect(tokens).toContain("--basalt-leading-action-sm: calc(18 / 13)");
		expect(tokens).toContain("--basalt-leading-action-lg: calc(22 / 15)");
		expect(tokens).toContain("--basalt-space-control-x-icon: var(--basalt-space-control-x-sm)");
		expect(tokens).toContain("--basalt-space-control-x-sm-icon: var(--basalt-space-lg)");
		expect(tokens).toContain("--basalt-space-control-x-lg-icon: var(--basalt-space-control-x)");
		expect(tokens).toContain(".basalt-action-icon.basalt-action-inset");
		const actionInset = tokens.match(/\.basalt-action-inset \{([^}]+)\}/)?.[1];
		expect(actionInset).toContain(
			"min-block-size: calc(var(--basalt-action-size) - 2 * var(--basalt-border-width))",
		);
		const iconInset = tokens.match(/\.basalt-action-icon\.basalt-action-inset \{([^}]+)\}/)?.[1];
		expect(iconInset).toContain(
			"inline-size: calc(var(--basalt-action-size) - 2 * var(--basalt-border-width))",
		);
		const capsuleCount = tokens.match(/\.basalt-capsule-count \{([^}]+)\}/)?.[1];
		expect(capsuleCount).toContain("font-size: var(--basalt-text-xs)");
		expect(capsuleCount).toContain("line-height: var(--basalt-leading-inline)");
	});
	it("ships axis-specific code scroll containment in standalone CSS", () => {
		for (const [axis, value] of [
			["x", "contain"],
			["y", "auto"],
		]) {
			const rule = standalone.match(
				new RegExp(`\\.overscroll-${axis}-${value} \\{([^}]+)\\}`),
			)?.[1];
			expect(rule).toContain(`overscroll-behavior-${axis}: ${value}`);
		}
	});
	it("uses four relative spacing steps and content-driven sizing", () => {
		for (const [name, value] of Object.entries({
			xs: "0.125rem",
			sm: "0.25rem",
			md: "0.375rem",
			lg: "0.5rem",
		})) {
			expect(tokens).toContain(`--basalt-space-${name}: ${value}`);
		}
		for (const role of ["action", "inline", "banner"]) {
			const block = tokens.match(new RegExp(`\\.basalt-${role} \\{([^}]+)\\}`))?.[1] ?? "";
			expect(block).toContain("line-height: var(--basalt-leading-");
			expect(block).not.toMatch(/(?:^|\n)\s*(?:height|max-height):/);
		}
		expect(tokens).not.toContain(".basalt-action-icon::after");
		for (const css of [tokens, standalone]) {
			const iconSm = css.match(/\.basalt-action-icon-sm \{([^}]+)\}/)?.[1];
			expect(iconSm).toContain("inline-size: var(--basalt-size-control-sm)");
			expect(iconSm).toContain("block-size: var(--basalt-size-control-sm)");
			expect(iconSm).toContain("min-inline-size: var(--basalt-size-control-sm)");
			expect(iconSm).toContain("min-block-size: var(--basalt-size-control-sm)");
		}
	});
	it("keeps scoped resets below components and caller utilities in both entrypoints", () => {
		for (const css of [tailwind, standalone]) {
			expect(css).toContain("@layer theme, base, components, utilities;");
		}
	});
	it("separates card and layout tiers from compact control spacing", () => {
		for (const role of ["card", "layout"]) {
			for (const [suffix, value] of [
				["-sm", "0.75rem"],
				["", "1rem"],
				["-lg", "1.5rem"],
				["-xl", "2rem"],
			]) {
				const name = `${role}${suffix}`;
				for (const css of [tokens, standalone])
					expect(css).toContain(`--basalt-space-${name}: ${value}`);
				expect(tailwind).toContain(`--spacing-basalt-${name}: var(--basalt-space-${name})`);
				for (const utility of [
					"p",
					"px",
					"py",
					"m",
					"mx",
					"my",
					"gap",
					"gap-x",
					"gap-y",
					"space-x",
					"space-y",
				]) {
					const selector = `.${utility}-basalt-${name}`;
					expect(standalone).toContain(
						utility.startsWith("space-")
							? `:where(${selector} > :not(:last-child)) {`
							: `${selector} {`,
					);
				}
			}
		}
		expect(tokens).toContain("--basalt-space-control-y: var(--basalt-space-sm)");
		expect(tokens).toContain("--basalt-space-row-y: var(--basalt-space-md)");
		expect(tokens).toContain("--basalt-space-nav-inset: var(--basalt-space-lg)");
		expect(tokens).toContain("--basalt-space-sidebar-inset: var(--basalt-space-layout)");
		expect(tokens).toContain("--basalt-size-sidebar-brand-slot:");
		for (const css of [tokens, standalone]) {
			expect(css).toContain("--basalt-size-sidebar-width: 15rem");
			expect(css).toContain("--basalt-size-sidebar-logo: 1.5rem");
		}
		expect(SIDEBAR_DEFAULT_WIDTH_PX).toBe(15 * 16);
		for (const css of [tokens, standalone]) {
			expect(css).toContain("--basalt-size-sidebar-row: var(--basalt-size-control)");
			expect(css).toMatch(
				/\[data-basalt-sidebar\]\[data-collapsed\] \[data-slot="sidebar-toggle"\] \{[^}]*inline-size: var\(--basalt-size-control\);[^}]*block-size: var\(--basalt-size-sidebar-row\);/,
			);
			expect(css).toMatch(
				/\[data-basalt-sidebar\]\[data-collapsed\] \[data-slot="sidebar-brand-copy"\] \{[^}]*display: none;/,
			);
		}
		expect(tokens).toContain("--basalt-space-panel-x: var(--basalt-space-card)");
		expect(tokens).toContain("--basalt-space-panel-y: var(--basalt-space-card-sm)");
		expect(tokens).toContain("--basalt-space-table-edge: var(--basalt-space-panel-x)");
		expect(tokens).toContain("--basalt-space-table-x: 0.75rem");
		expect(tokens).toContain("--basalt-space-table-y: var(--basalt-space-lg)");
		expect(tokens).not.toContain("data-basalt-table-edge");
		expect(tailwind).toContain("--spacing-basalt-table-edge: var(--basalt-space-table-edge)");
	});
	it("gives action labels horizontal breathing room at every size", () => {
		for (const css of [tokens, standalone]) {
			expect(css).toContain("--basalt-space-control-x-sm: 0.625rem");
			expect(css).toContain("--basalt-space-control-x: 0.75rem");
			expect(css).toContain("--basalt-space-control-x-lg: 1rem");
		}
	});
	it("emits zero padding once, before axis overrides", () => {
		expect(standalone.match(/\.p-0 \{/g)).toHaveLength(1);
		expect(standalone.indexOf(".p-0 {")).toBeLessThan(standalone.indexOf(".px-basalt-space-lg {"));
	});
	it("owns the control, icon, surface and touch scales independently of the host", () => {
		for (const [role, value] of Object.entries({
			control: "2.125rem",
			"control-sm": "1.75rem",
			"control-lg": "2.5rem",
			icon: "0.875rem",
			"icon-lg": "1rem",
			touch: "2.75rem",
			"table-row": "2.75rem",
			rail: "4.25rem",
		})) {
			expect(tokens).toContain(`--basalt-size-${role}: ${value}`);
			expect(tailwind).toContain(`--spacing-basalt-${role}: var(--basalt-size-${role})`);
			expect(standalone).toContain(`--basalt-size-${role}: ${value}`);
		}
		expect(tokens).not.toContain("var(--spacing)");
	});
	it("does not reintroduce host-owned nonzero padding, margin or gaps inside components", () => {
		for (const file of readdirSync("packages/basalt/src/components")) {
			if (!file.endsWith(".tsx") || file.includes(".test.")) continue;
			const source = readFileSync(`packages/basalt/src/components/${file}`, "utf8");
			expect(source, file).not.toMatch(/\bleading-[1-9]/);
			expect(source, file).not.toMatch(
				/\b(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy])-(?:[1-9]\d*(?:\.\d+)?|0\.\d+)(?![\w./])/,
			);
		}
	});
	it("defines shared panel and row roles for composite controls", () => {
		for (const role of [
			"panel-x",
			"panel-y",
			"content-gap",
			"row-x",
			"row-y",
			"row-gap",
			"row-content",
			"nav-inset",
			"sidebar-inset",
			"nav-gap",
		]) {
			expect(tokens).toContain(`--basalt-space-${role}:`);
			expect(tailwind).toContain(`--spacing-basalt-${role}: var(--basalt-space-${role})`);
			expect(standalone).toContain(`--basalt-space-${role}:`);
		}
	});
	it("resets native group insets at every public form-group boundary", () => {
		const choiceHelper = readFileSync("packages/basalt/src/utils/choice-group.tsx", "utf8");
		expect(choiceHelper).toMatch(/<fieldset[\s\S]*?CHOICE_GROUP_FIELDSET_CLASS|basalt-ui/);
		expect(choiceHelper).toContain(
			'CHOICE_GROUP_FIELDSET_CLASS = "basalt-ui flex flex-col gap-basalt-field-gap"',
		);
		expect(readFileSync("packages/basalt/src/components/segment-control.tsx", "utf8")).toMatch(
			/<fieldset[\s\S]*?className=[^>]*basalt-ui/,
		);
		for (const file of ["radio", "checkbox", "switch"]) {
			const source = readFileSync(`packages/basalt/src/components/${file}.tsx`, "utf8");
			expect(source, file).toContain("ChoiceGroupFieldset");
			expect(source, file).toContain("ChoiceGroupLegend");
		}
		expect(standalone).toContain(":where(.basalt-ui:is(fieldset), .basalt-ui fieldset)");
		expect(standalone).toContain(":where(.basalt-ui:is(legend), .basalt-ui legend)");
	});
	it("ships every dimension variable referenced by a class", () => {
		const known = new Set(
			Array.from(
				tokens.matchAll(/--(basalt-(?:space|size|border-width|safe)[\w-]*):/g),
				(match) => match[1],
			),
		);
		for (const match of tailwind.matchAll(/--spacing-basalt-[\w-]+:\s*var\(--(basalt-[\w-]+)\)/g))
			expect(known.has(match[1]), match[1]).toBe(true);
	});
	it("gives native legends their own field gap instead of relying on fieldset flex gap", () => {
		const choiceHelper = readFileSync("packages/basalt/src/utils/choice-group.tsx", "utf8");
		expect(choiceHelper).toMatch(/CHOICE_LEGEND_CLASS[\s\S]*?mb-basalt-field-gap/);
		expect(choiceHelper).toContain("<legend");
		expect(standalone).toContain(".mb-basalt-field-gap");
		const example = readFileSync("src/pages/ui/examples/loader/options.tsx", "utf8");
		expect(example).not.toMatch(/<Switch.Group[^>]*className/);
	});
	it("uses integer line boxes, Inter display, CJK fallbacks, and unified typography tokens", () => {
		for (const css of [tokens, standalone]) {
			expect(css).toContain("--basalt-leading-tight: 1.25;");
			expect(css).toContain('"PingFang SC"');
			expect(css).toContain("--basalt-font-display: var(--basalt-font-sans);");
		}
		expect(tailwind).toContain("--text-basalt-sm--line-height: calc(16 / 12);");
		expect(tailwind).toContain("--text-basalt-md--line-height: calc(20 / 13);");
		expect(tailwind).not.toContain("-0.003em");
		expect(tailwind).toContain("--text-basalt-sm--letter-spacing: 0em;");
		expect(tailwind).toContain("--text-basalt-md--letter-spacing: 0em;");
	});
});
