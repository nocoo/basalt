import { describe, expect, it } from "vitest";
import { TEMPLATE_MANIFEST } from "../models/template-manifest";
import { CATALOG, catalogNavName } from "../pages/ui/catalog";
import { CATALOG_CATEGORIES, catalogCategoryPath } from "../pages/ui/catalog-categories";
import { applyMetadataToHtml, pageMetadata, pageMetaTags } from "./metadata";
import { SHOWCASE_PAGES, SITE } from "./site";

describe("page metadata", () => {
	it("describes the landing, catalog, and individual examples with SEO-length titles and descriptions", () => {
		expect(pageMetadata("/").title).toBe(SITE.homeTitle);
		expect(pageMetadata("/").description).toBe(SITE.description);
		expect(pageMetadata("/ui/", "Component library").path).toBe("/ui");
		for (const [path, name, expectedTitle] of [
			["/ui", "Component library", "React UI Components & Web UI Library · basalt."],
			["/ui/chart", "Chart", "React Charts & ChartFrame Component · basalt."],
			["/dashboard", "Analytics overview", "Analytics Dashboard Template — React UI · basalt."],
			[
				"/templates/agent-workspace",
				"Agent workspace",
				"AI Agent Workspace Template — React UI · basalt.",
			],
			[
				"/templates/not-found",
				"Not found template",
				"Not Found Page Template — React UI · basalt.",
			],
			["/banking", "Finance & wealth", "Finance & Wealth Dashboard Template · basalt."],
			["/network", "Network operations", "Network Operations Dashboard Template · basalt."],
			["/ui/button", "Button", "Button — React UI Component · basalt."],
			["/typeface", "Typeface", "Typography & Type Scale System · basalt."],
			["/forms", "Forms", "React Form Components & Patterns · basalt."],
			["/animation", "Motion", "UI Motion & Animation Tokens — React · basalt."],
		]) {
			const page = pageMetadata(path, name);
			expect(page.title).toBe(expectedTitle);
			expect(page.title.length, path).toBeLessThanOrEqual(60);
			expect(page.description).not.toBe(SITE.description);
			expect(page.description.length, path).toBeGreaterThanOrEqual(120);
			expect(page.description.length, path).toBeLessThanOrEqual(155);
			expect(pageMetaTags(page).find((tag) => tag.key === "og:url")?.content).toBe(
				`https://basaltui.com${path}`,
			);
		}
		const notFound = pageMetadata("/templates/not-found", "Not found template");
		expect(notFound.description).toContain("template");
		expect(notFound.description).toContain("404");

		expect(pageMetadata("/ui/custom").description).toContain("Component");
		expect(pageMetadata("/ui/responsive-master-detail", "Responsive Master Detail").title).toBe(
			"Responsive Master Detail — React UI Component · basalt.",
		);
		expect(pageMetadata("/ui/very-long-custom", "Very Long Custom Component Name").title).toBe(
			"Very Long Custom Component Name — React UI · basalt.",
		);
		expect(pageMetadata("/ui/button/source", "Button source").title).toBe(
			"Button source · basalt.",
		);
		expect(pageMetadata("/custom").description).toContain("Interface");
		expect(pageMetadata("/ui/overview/action", "Actions overview").title).toBe(
			"Actions — React UI Components · basalt.",
		);
		expect(pageMetadata("/ui/overview/action", "Actions overview").description).toContain(
			"Basalt React UI",
		);
		expect(pageMetadata("/ui/overview/unknown").description).toContain("Component");
	});

	it("keeps every sitemap route title within 60 chars and description within 120-155 chars", () => {
		const pages = [
			...SHOWCASE_PAGES.filter((page) => page.inSitemap).map((page) =>
				pageMetadata(page.path, page.title),
			),
			...CATALOG_CATEGORIES.map((category) =>
				pageMetadata(catalogCategoryPath(category.id), `${category.label} overview`),
			),
			...TEMPLATE_MANIFEST.map((template) =>
				pageMetadata(`/templates/${template.slug}`, template.title),
			),
			...CATALOG.map((entry) => pageMetadata(`/ui/${entry.slug}`, catalogNavName(entry))),
		];
		for (const page of pages) {
			expect(page.title.length, page.path).toBeLessThanOrEqual(60);
			if (page.path !== "/") {
				expect(page.description.length, page.path).toBeGreaterThanOrEqual(120);
				expect(page.description.length, page.path).toBeLessThanOrEqual(155);
			}
		}
	});

	it("synchronizes search, social, and structured metadata and safely escapes catalog text", () => {
		const page = pageMetadata("/ui/badge", 'Badge $& "status" <label>');
		const template =
			'<html><head><title>old</title><meta name="description" content="old" /><meta property="og:title" content="old" /><meta name="twitter:title" content="old" /><script type="application/ld+json">{}</script></head><body></body></html>';
		const html = applyMetadataToHtml(template, page);
		const document = new DOMParser().parseFromString(html, "text/html");
		expect(document.title).toBe(page.title);
		for (const tag of pageMetaTags(page)) {
			const nodes = document.querySelectorAll(`meta[${tag.attribute}="${tag.key}"]`);
			expect(nodes).toHaveLength(1);
			expect(nodes[0].getAttribute("content")).toBe(tag.content);
		}
		expect(document.querySelector("label")).toBeNull();
		expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
			"https://basaltui.com/ui/badge",
		);
		const graph = JSON.parse(
			document.querySelector('script[type="application/ld+json"]')?.textContent || "{}",
		);
		expect(graph["@graph"]).toContainEqual(
			expect.objectContaining({
				"@type": "WebPage",
				url: "https://basaltui.com/ui/badge",
				name: page.title,
			}),
		);
		expect(applyMetadataToHtml(html, page)).toBe(html);
	});
});
