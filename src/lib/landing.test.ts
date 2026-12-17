import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEMPLATE_MANIFEST } from "../models/template-manifest";
import {
	CATALOG_CATEGORIES,
	type CatalogCategory,
	catalogCategoryPath,
} from "../pages/ui/catalog-categories";
import { CATEGORY_GUIDES } from "../pages/ui/catalog-category-guides";
import {
	applyCrawlPage,
	applyTemplateViewportDocument,
	catalogCrawlPage,
	categoryCrawlPage,
	homeCrawlPage,
	uiIndexCrawlPage,
} from "./crawl";
import {
	LANDING_FAQS,
	LANDING_HEADING,
	LANDING_PRIMARY_LINKS,
	LANDING_RELATED_LINKS,
	LANDING_TEMPLATES,
} from "./landing";
import {
	applyLandingToIndexHtml,
	renderLandingBody,
	requiredLandingSnippets,
} from "./landing-document";
import { SITE } from "./site";
import { APP_VERSION } from "./version";

function parse(html: string) {
	return new DOMParser().parseFromString(html, "text/html");
}

describe("landing document", () => {
	it("prerenders every category's design thinking and practices from the shared guide", () => {
		for (const category of CATALOG_CATEGORIES) {
			const page = categoryCrawlPage(category.id);
			const document = parse(page.html);
			expect(page.path).toBe(catalogCategoryPath(category.id));
			expect(document.querySelector("h1")?.textContent).toBe(`${category.label} overview`);
			expect(document.body.textContent).toContain(CATEGORY_GUIDES[category.id].rationale);
			for (const practice of CATEGORY_GUIDES[category.id].practices)
				expect(document.body.textContent).toContain(practice);
			expect(uiIndexCrawlPage([]).html).toContain(catalogCategoryPath(category.id));
		}
		expect(() => categoryCrawlPage("unknown" as CatalogCategory)).toThrow(
			"Unknown catalog category",
		);
	});
	it("exposes the complete landing content and template destinations without JavaScript", () => {
		const body = renderLandingBody();
		expect(body).not.toContain('<link rel="preload"');
		const document = parse(body);
		expect(document.querySelectorAll("h1")).toHaveLength(1);
		expect(document.querySelector("h1")?.textContent).toBe(LANDING_HEADING);
		expect(document.querySelector("#main-content")).not.toBeNull();
		expect(document.querySelectorAll(".landing-faq-list details")).toHaveLength(
			LANDING_FAQS.length,
		);
		expect(document.querySelectorAll(".landing-showcase-list details")).toHaveLength(
			LANDING_TEMPLATES.length,
		);
		expect(document.querySelectorAll(".landing-showcase-list details[open]")).toHaveLength(1);
		expect(document.querySelector('[href="#main-content"]')?.textContent).toBe(
			"Skip to main content",
		);
		const nav = document.querySelector(".landing-nav");
		expect(nav).not.toBeNull();
		for (const link of LANDING_PRIMARY_LINKS) {
			expect(nav?.querySelector(`[href="${link.href}"]`)?.textContent).toBe(link.label);
		}
		for (const template of LANDING_TEMPLATES) {
			expect(
				document.querySelector(`.landing-showcase-list a[href="${template.href}"]`),
			).not.toBeNull();
		}
		for (const url of [
			SITE.npm,
			SITE.github,
			SITE.portfolio,
			...LANDING_RELATED_LINKS.map((link) => link.href),
		]) {
			expect(body).toContain(url);
		}
		expect(document.querySelector("footer #landing-version")?.textContent).toBe(`v${APP_VERSION}`);
		expect(document.querySelector("header")?.textContent).not.toContain(`v${APP_VERSION}`);
	});

	it("keeps every header navigation link visible on small screens", () => {
		const css = readFileSync("src/styles/landing.css", "utf8");
		expect(css).not.toContain(".landing-nav :where(a:first-child)");
		expect(css).not.toContain(".landing-nav :where(a:last-child)");
		expect(css).toContain("flex: 1 0 100%");
	});

	it("keeps index.html synchronized with the shared page and canonical metadata", () => {
		const html = readFileSync("index.html", "utf8");
		for (const snippet of requiredLandingSnippets()) expect(html).toContain(snippet);
		expect(html).toContain(renderLandingBody());
		expect(applyLandingToIndexHtml(html)).toBe(html);
		const document = parse(html);
		expect(document.querySelector("footer #landing-version")?.textContent).toBe(`v${APP_VERSION}`);
		expect(document.querySelector("header")?.textContent).not.toContain(`v${APP_VERSION}`);
		expect(document.querySelector('meta[name="basalt-version"]')).toBeNull();
		expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute("content")).toBe(
			"light dark",
		);
		expect(document.querySelector('meta[name="text-scale"]')?.getAttribute("content")).toBe(
			"scale",
		);
		expect(document.body.querySelectorAll('link[rel="preload"]')).toHaveLength(0);
	});

	it("removes the old global width styles on regeneration and loads CSS without JavaScript", () => {
		const html = applyLandingToIndexHtml(
			'<!doctype html><html><head><title>basalt.</title><style id="basalt-landing-css">header,main,footer{max-width:720px}</style></head><body><div id="root"></div></body></html>',
		);
		expect(html).not.toContain("basalt-landing-css");
		expect(html).not.toContain("max-width:720px");
		const document = parse(html);
		expect(document.querySelector('link[rel="stylesheet"]')?.getAttribute("href")).toBe(
			"/src/index.css",
		);
		expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
			"https://basaltui.com/",
		);
		expect(document.querySelector("h1")?.textContent).toBe(LANDING_HEADING);
		expect(applyLandingToIndexHtml(html)).toBe(html);
	});

	it("writes scoped, escaped page-specific crawl HTML for catalog surfaces", () => {
		const page = catalogCrawlPage("badge", "Tag $& <Badge>", 'A "label" & <tag>.');
		const document = parse(page.html);
		expect(document.querySelector("[data-crawl-page] main")).not.toBeNull();
		expect(document.querySelector("h1")?.textContent).toBe("Tag $& <Badge>");
		expect(document.body.textContent).toContain('A "label" & <tag>.');
		expect(document.querySelector("badge, tag")).toBeNull();
		expect(catalogCrawlPage("text", "Text").html).toContain("@nocoo/basalt");
		const marked = applyCrawlPage(
			'<html><head><title>old</title></head><body><div id="root"><!--seo:body-->old<!--/seo:body--></div></body></html>',
			page,
		);
		expect(parse(marked).querySelector("h1")?.textContent).toBe("Tag $& <Badge>");
		expect(parse(marked).title).toBe("Tag $& <Badge> — React UI Component · basalt.");
		expect(
			parse(uiIndexCrawlPage([{ slug: "button", name: "Button" }]).html).querySelector(
				'[href="/ui/button"]',
			),
		).not.toBeNull();
		const applied = applyCrawlPage(
			'<html><head></head><body><div id="root">old</div></body></html>',
			homeCrawlPage(),
		);
		expect(parse(applied).querySelector("h1")?.textContent).toBe(LANDING_HEADING);
		const viewHtml = applyTemplateViewportDocument(
			'<html><head><link rel="canonical" href="https://basaltui.com/" /></head><body><div id="root"><div data-landing-page="true">hero</div></div></body></html>',
			TEMPLATE_MANIFEST[0],
		);
		expect(viewHtml).toContain('<meta name="robots" content="noindex" />');
		expect(viewHtml).not.toContain("canonical");
		expect(parse(viewHtml).querySelector("#root")?.children).toHaveLength(0);
	});
});
