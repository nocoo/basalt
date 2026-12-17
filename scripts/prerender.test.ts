import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyNotFoundDocument } from "../src/lib/crawl";
import { LANDING_HEADING } from "../src/lib/landing";
import { SHOWCASE_PATHS } from "../src/lib/site";
import { APP_VERSION } from "../src/lib/version";
import { TEMPLATE_MANIFEST } from "../src/models/template-manifest";
import { CATALOG, CATALOG_CATEGORIES } from "../src/pages/ui/catalog";
import { catalogCategoryPath } from "../src/pages/ui/catalog-categories";
import { fileForPath, prerenderHtml } from "./prerender";

const TEMPLATE =
	'<!doctype html><html><head><title>basalt.</title><meta name="description" content="d" /><link rel="canonical" href="https://basaltui.com/" /><meta property="og:title" content="t" /><meta property="og:url" content="https://basaltui.com" /><meta property="og:description" content="d" /></head><body><div id="root">shell</div></body></html>';

describe("prerender", () => {
	it("writes real HTML and distinct metadata for every sitemap page", () => {
		const dist = mkdtempSync(path.join(tmpdir(), "basalt-prerender-"));
		const written = prerenderHtml(dist, TEMPLATE);
		expect(written).toContain(path.join(dist, "ui.html"));
		expect(written).toContain(path.join(dist, "ui/button.html"));
		const paths = [
			...SHOWCASE_PATHS,
			...TEMPLATE_MANIFEST.map((template) => `/templates/${template.slug}`),
			...CATALOG_CATEGORIES.map((category) => catalogCategoryPath(category.id)),
			...CATALOG.map((entry) => `/ui/${entry.slug}`),
		];
		expect(written).toHaveLength(paths.length + TEMPLATE_MANIFEST.length + 1);
		for (const entry of TEMPLATE_MANIFEST) {
			const viewPath = fileForPath(dist, `/view/${entry.slug}`);
			expect(written).toContain(viewPath);
			const raw = readFileSync(viewPath, "utf8");
			expect(raw).not.toContain("data-landing-page");
			expect(raw).not.toContain("scene-hero");
			const viewDoc = new DOMParser().parseFromString(raw, "text/html");
			expect(viewDoc.querySelector("#root")?.children).toHaveLength(0);
			expect(viewDoc.querySelector("h1")).toBeNull();
			expect(viewDoc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
			expect(viewDoc.querySelector('link[rel="canonical"]')).toBeNull();
		}
		const notFound = new DOMParser().parseFromString(
			readFileSync(path.join(dist, "404.html"), "utf8"),
			"text/html",
		);
		expect(written).toContain(path.join(dist, "404.html"));
		expect(notFound.querySelector("h1")?.textContent).toBe("Page not found");
		expect(notFound.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
		const indexed = TEMPLATE.replace("</head>", '<meta name="robots" content="index" /></head>');
		const replaced = applyNotFoundDocument(indexed);
		expect(replaced.match(/<meta name="robots"/g)).toHaveLength(1);
		expect(replaced).toContain('content="noindex"');
		expect(notFound.querySelector('link[rel="canonical"]')).toBeNull();
		for (const route of paths) {
			const html = readFileSync(fileForPath(dist, route), "utf8");
			const document = new DOMParser().parseFromString(html, "text/html");
			expect(document.querySelector('meta[name="basalt-version"]')).toBeNull();
			if (route === "/") {
				expect(document.querySelector("footer #landing-version")?.textContent).toBe(
					`v${APP_VERSION}`,
				);
				expect(document.querySelector("header")?.textContent).not.toContain(`v${APP_VERSION}`);
			} else {
				expect(document.querySelector("#landing-version")).toBeNull();
			}
			expect(document.querySelectorAll("h1")).toHaveLength(1);
			expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
				`https://basaltui.com${route}`,
			);
			expect(document.querySelector('meta[name="twitter:title"]')?.getAttribute("content")).toBe(
				document.title,
			);
			if (route === "/") expect(document.querySelector("h1")?.textContent).toBe(LANDING_HEADING);
			else expect(document.querySelector("h1")?.textContent).not.toBe(LANDING_HEADING);
		}
		expect(readFileSync(fileForPath(dist, "/ui"), "utf8")).toContain(
			`href="/ui/${CATALOG[0].slug}"`,
		);
		expect(readFileSync(fileForPath(dist, "/dashboard"), "utf8")).toContain(
			"dashboard-dark-1200.webp",
		);
		const notFoundTemplate = new DOMParser().parseFromString(
			readFileSync(fileForPath(dist, "/templates/not-found"), "utf8"),
			"text/html",
		);
		expect(notFoundTemplate.title).toBe("Not Found Page Template — React UI · basalt.");
		expect(notFoundTemplate.querySelector("h1")?.textContent).toBe("Not found template");
		expect(
			notFoundTemplate.querySelector('meta[name="description"]')?.getAttribute("content"),
		).toContain("template");
	});
});
