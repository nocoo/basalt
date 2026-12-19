import { describe, expect, it } from "vitest";
import navigation from "./catalog-content/families/navigation";
import { CATALOG_CONTENT_FAMILY } from "./generated/catalog-content-family";
import { CATALOG_SOURCE_FILES } from "./generated/catalog-source-files";

const NAVIGATION_SCENARIOS = {
	"editable-nav-item": ["editable-nav-item-folders", "editable-nav-item-saved-views"],
	"command-palette": ["command-palette-with-grouped-items", "command-palette-simple-flat-list"],
	tabs: ["tabs-variants", "tabs-many-tabs"],
	breadcrumbs: ["breadcrumbs-basic", "breadcrumbs-loading"],
	toolbar: ["toolbar-input-shorthand", "toolbar-button-actions"],
	"table-of-contents": [
		"table-of-contents-options",
		"table-of-contents-no-active-item",
		"table-of-contents-without-title",
	],
	sidebar: ["sidebar-default", "sidebar-drawer", "sidebar-provider"],
	pagination: ["pagination-default", "pagination-numbered", "pagination-simple"],
} as const;

const NAVIGATION_DESCRIPTIONS = {
	"command-palette": "Search pages and commands.",
	tabs: "Tabbed navigation.",
	breadcrumbs: "Hierarchical location.",
	toolbar:
		"Compose explicit toolbar controls into one grouped card. ToolbarButton and ToolbarInput are aliases of Toolbar.Button and Toolbar.Input respectively, sharing the same implementation and props interfaces.",
	"table-of-contents": "On-this-page list.",
	sidebar:
		'App chrome: L0 sidebar with an L1 content island that floats a corner shadow. SidebarProvider supports SSR-safe localStorage persistence via storageKey and exposes railCollapsed (collapsed && !(peek && peeking)). Structured SidebarItem props (icon, label, subtitle, count, countTone, badge, shortcut, dot, loading, external, actions, tooltip) auto-collapse to a centered icon button with tooltip and corner status dot while preserving focus identity; asChild and freeform children remain separate mutually exclusive modes. SidebarAction provides primary/secondary/outline/dashed button or link CTAs, SidebarSwitcher handles workspace/tenant/repo switching (compose with outer DropdownMenuTrigger asChild), SidebarSubList draws an indented guide-line nested list aligned to the rail axis, SidebarCard provides an L2 status/telemetry div or button with optional collapsed beacon, and SidebarGroup supports controlled open/onOpenChange, static collapsible={false}, count badge beside the label, chevronVisibility, and SidebarGroupAction. SidebarSearch accepts optional registerShortcut (supports ⌘K/Cmd+K/Ctrl+K/Mod+K with optional Shift+ or /) for single-owner key handling. SidebarUser supports mutually exclusive menu or identity/sign-out modes with subtitle, signOutDisabled (for buttons and links), and collapsed-rail avatar stability. SidebarDrawer defaults showCloseButton={false} so it never overlaps SidebarToggle mode="dismiss". SidebarIconItem remains exported for manual icon-rail compositions.',
} as const;

describe("navigation catalog content family", () => {
	it("owns all navigation slugs with generated owners", () => {
		expect(Object.keys(navigation)).toEqual(Object.keys(NAVIGATION_SCENARIOS));
		expect(Object.keys(navigation)).toHaveLength(8);
		expect(
			Object.entries(CATALOG_CONTENT_FAMILY)
				.filter(([, family]) => family === "navigation")
				.map(([slug]) => slug)
				.sort(),
		).toEqual(Object.keys(NAVIGATION_SCENARIOS).sort());
		expect(Object.keys(CATALOG_CONTENT_FAMILY)).toHaveLength(82);
	});

	it("keeps all navigation scenarios in their audited order", () => {
		let count = 0;
		for (const [slug, ids] of Object.entries(NAVIGATION_SCENARIOS)) {
			const examples = navigation[slug]?.examples ?? [];
			expect(
				examples.map((example) => example.id),
				slug,
			).toEqual(ids);
			expect(
				examples.every(
					(example) =>
						example.title.length > 0 &&
						example.code.length > 0 &&
						typeof example.render === "function",
				),
				slug,
			).toBe(true);
			count += examples.length;
		}
		expect(count).toBe(19);
	});

	it("preserves every EXTRA docs field and implementation source", () => {
		for (const [slug, description] of Object.entries(NAVIGATION_DESCRIPTIONS)) {
			const docs = navigation[slug]?.docs;
			expect(docs?.description, slug).toBe(description);
			expect(docs?.usage.length, slug).toBeGreaterThan(0);
			expect(docs?.variants, slug).toEqual([]);
			expect(docs?.api[0]?.props, slug).toBeDefined();
			expect(docs?.provenance, slug).toEqual({
				owner: "nocoo",
				repo: "pew",
				ref: "97a890fabe6e",
				file: "packages/web/src/components",
			});
			expect(docs?.implementationSource, slug).toEqual({
				owner: "nocoo",
				repo: "basalt",
				ref: "main",
				file: `packages/basalt/src/components/${slug}.tsx`,
				hash: CATALOG_SOURCE_FILES[slug]?.hash,
			});
		}
	});
});
