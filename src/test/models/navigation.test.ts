import { describe, expect, it } from "vitest";
import {
	ALL_COLLAPSED_NAV_ITEMS,
	buildCommandPaletteResults,
	CATALOG_ICON_IDS,
	CATEGORY_OVERVIEW_ITEMS,
	FOUNDATION_NAV_ITEMS,
	LIBRARY_CATEGORY_GROUPS,
	LIBRARY_INDEX_ITEM,
	matchesSearchQuery,
	normalizePathname,
	PATTERN_NAV_ITEMS,
	resolveCatalogContext,
	resolveRouteBreadcrumbs,
	resolveRouteTitle,
	SHOWCASE_NAV_ITEMS,
	SHOWCASE_ROUTES,
	SHOWCASE_TITLES,
	TEMPLATE_NAV_GROUPS,
} from "@/models/navigation";
import { CATALOG } from "@/pages/ui/catalog";

describe("navigation model", () => {
	it("maps every catalog entry to an icon without dead planned slugs", () => {
		const catalogSlugs = CATALOG.map((entry) => entry.slug).sort();
		expect(Object.keys(CATALOG_ICON_IDS).sort()).toEqual(catalogSlugs);
		expect(Object.keys(CATALOG_ICON_IDS)).toHaveLength(82);
	});

	it("keeps routes, titles, and separated Templates vs Showcases IA coherent", () => {
		expect(SHOWCASE_TITLES["/"]).toBe("Home");
		expect(SHOWCASE_TITLES["/dashboard"]).toBe("Analytics overview");
		expect(SHOWCASE_TITLES["/templates"]).toBeUndefined();
		expect(SHOWCASE_TITLES["/settings"]).toBeUndefined();
		expect(SHOWCASE_TITLES["/login"]).toBeUndefined();
		expect(SHOWCASE_TITLES["/accounts"]).toBeUndefined();
		expect(SHOWCASE_ROUTES.some((route) => route.path === "/404" && !route.inSitemap)).toBe(true);

		expect(TEMPLATE_NAV_GROUPS.map((group) => group.label)).toEqual([
			"Workspaces",
			"Dashboards",
			"Standalone",
		]);
		const templateItems = TEMPLATE_NAV_GROUPS.flatMap((group) => group.items);
		expect(templateItems).toHaveLength(7);
		expect(templateItems.every((item) => item.path.startsWith("/templates/"))).toBe(true);

		expect(SHOWCASE_NAV_ITEMS.map((item) => item.path)).toEqual([
			"/dashboard",
			"/banking",
			"/network",
			"/health",
		]);

		expect(PATTERN_NAV_ITEMS.map((item) => item.label)).toEqual([
			"Forms",
			"Tables",
			"Navigation",
			"Dialogs",
		]);
		expect(FOUNDATION_NAV_ITEMS.map((item) => item.label)).toEqual([
			"Color Palette",
			"Typeface",
			"Layout",
			"Motion",
			"Loading",
			"Agent Prompts",
		]);
		expect(LIBRARY_INDEX_ITEM.path).toBe("/ui");
		expect(ALL_COLLAPSED_NAV_ITEMS).toHaveLength(
			templateItems.length +
				SHOWCASE_NAV_ITEMS.length +
				PATTERN_NAV_ITEMS.length +
				FOUNDATION_NAV_ITEMS.length +
				1,
		);
		expect(CATEGORY_OVERVIEW_ITEMS).toHaveLength(LIBRARY_CATEGORY_GROUPS.length);
	});

	it("normalizes pathnames and resolves catalog context", () => {
		expect(normalizePathname("")).toBe("/");
		expect(normalizePathname("/")).toBe("/");
		expect(normalizePathname("/ui/button///")).toBe("/ui/button");

		expect(resolveCatalogContext("/dashboard")).toEqual({ isSource: false });
		expect(resolveCatalogContext("/ui/overview/action").overviewCategory?.label).toBe("Actions");
		expect(resolveCatalogContext("/ui/button")).toMatchObject({
			entry: { slug: "button" },
			isSource: false,
		});
		expect(resolveCatalogContext("/ui/button/source")).toMatchObject({
			entry: { slug: "button" },
			isSource: true,
		});
		expect(resolveCatalogContext("/ui/unknown/extra")).toEqual({ isSource: false });
	});

	it("resolves titles and linked ancestor breadcrumb chains across all partitions", () => {
		expect(resolveRouteTitle("/dashboard")).toBe("Analytics overview");
		expect(resolveRouteTitle("/templates/agent-workspace")).toBe("Agent workspace");
		expect(resolveRouteTitle("/templates/not-found")).toBe("Not found template");
		expect(resolveRouteTitle("/ui/overview/action")).toBe("Actions overview");
		expect(resolveRouteTitle("/ui/command-palette")).toBe("Command Palette");
		expect(resolveRouteTitle("/ui/button/source")).toBe("Button source");
		expect(resolveRouteTitle("/unknown-route")).toBe("Analytics overview");
		expect(resolveRouteBreadcrumbs("/unknown-route")).toEqual([{ label: "Analytics overview" }]);

		expect(resolveRouteBreadcrumbs("/dashboard")).toEqual([
			{ href: "/dashboard", label: "Showcases" },
			{ label: "Analytics overview" },
		]);
		expect(resolveRouteBreadcrumbs("/banking")).toEqual([
			{ href: "/dashboard", label: "Showcases" },
			{ label: "Finance & wealth" },
		]);
		expect(resolveRouteBreadcrumbs("/templates/agent-workspace")).toEqual([
			{ href: "/templates/agent-workspace", label: "Templates" },
			{ label: "Agent workspace" },
		]);
		expect(resolveRouteBreadcrumbs("/forms")).toEqual([
			{ href: "/forms", label: "Patterns" },
			{ label: "Forms" },
		]);
		expect(resolveRouteBreadcrumbs("/palette")).toEqual([
			{ href: "/palette", label: "Foundations" },
			{ label: "Color Palette" },
		]);
		expect(resolveRouteBreadcrumbs("/ui")).toEqual([{ label: "Component library" }]);
		expect(resolveRouteBreadcrumbs("/ui/overview/action")).toEqual([
			{ href: "/ui", label: "Component library" },
			{ label: "Actions" },
		]);
		expect(resolveRouteBreadcrumbs("/ui/button")).toEqual([
			{ href: "/ui", label: "Component library" },
			{ href: "/ui/overview/action", label: "Actions" },
			{ label: "Button" },
		]);
		expect(resolveRouteBreadcrumbs("/ui/button/source")).toEqual([
			{ href: "/ui", label: "Component library" },
			{ href: "/ui/overview/action", label: "Actions" },
			{ href: "/ui/button", label: "Button" },
			{ label: "Button source" },
		]);
	});

	it("filters command palette entries by name, category label, and guidance keywords", () => {
		expect(matchesSearchQuery("Actions overview", "  overview   actions ")).toBe(true);
		expect(matchesSearchQuery("Actions overview", "missing")).toBe(false);

		const all = buildCommandPaletteResults("");
		expect(all.templateGroups).toHaveLength(TEMPLATE_NAV_GROUPS.length);
		expect(all.showcases).toHaveLength(SHOWCASE_NAV_ITEMS.length);
		expect(all.patterns).toHaveLength(PATTERN_NAV_ITEMS.length);
		expect(all.foundations).toHaveLength(FOUNDATION_NAV_ITEMS.length);
		expect(all.catalogEntries).toHaveLength(82);
		expect(all.catalogEntries.every((entry) => Boolean(entry.iconId && entry.categoryLabel))).toBe(
			true,
		);

		const filtered = buildCommandPaletteResults("actions overview");
		expect(filtered.templateGroups).toEqual([]);
		expect(filtered.showcases).toEqual([]);
		expect(filtered.patterns).toEqual([]);
		expect(filtered.foundations).toEqual([]);
		expect(filtered.libraryEntries.map((item) => item.path)).toEqual(["/ui/overview/action"]);
		expect(filtered.catalogEntries).toEqual([]);

		const agent = buildCommandPaletteResults("agent workspace");
		expect(agent.templateGroups.flatMap((group) => group.items).map((item) => item.path)).toEqual([
			"/templates/agent-workspace",
		]);

		const overlays = buildCommandPaletteResults("overlays");
		expect(overlays.catalogEntries.some((entry) => entry.slug === "dialog")).toBe(true);
		expect(overlays.catalogEntries.find((entry) => entry.slug === "dialog")).toMatchObject({
			iconId: CATALOG_ICON_IDS.dialog,
			categoryLabel: "Overlays",
		});

		const shortcuts = buildCommandPaletteResults("keyboard shortcuts");
		expect(shortcuts.catalogEntries.some((entry) => entry.slug === "kbd")).toBe(true);

		const showcases = buildCommandPaletteResults("showcases finance");
		expect(showcases.showcases.map((item) => item.path)).toEqual(["/banking"]);
	});
});
