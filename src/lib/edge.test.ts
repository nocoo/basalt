import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
	CONTENT_SECURITY_POLICY,
	cacheControlForPath,
	canonicalRedirect,
	DOCUMENT_CACHE_CONTROL,
	IMMUTABLE_ASSET_CACHE_CONTROL,
	isCrossOriginAssetPath,
	isImmutableAssetPath,
	isPreviewHost,
	isSourceViewerPath,
	isStaticMediaPath,
	LEGACY_PATH_REDIRECTS,
	legacyRedirectPath,
	SECURITY_HEADERS,
	STATIC_MEDIA_CACHE_CONTROL,
	stripLandingShell,
	withSecurityHeaders,
} from "./edge";

describe("edge canonicalization", () => {
	it("upgrades apex HTTP to HTTPS", () => {
		expect(canonicalRedirect(new URL("http://basaltui.com/ui"))).toBe("https://basaltui.com/ui");
	});

	it("sends www to the HTTPS apex and keeps the path", () => {
		expect(canonicalRedirect(new URL("https://www.basaltui.com/ui/button"))).toBe(
			"https://basaltui.com/ui/button",
		);
		expect(canonicalRedirect(new URL("http://www.basaltui.com/"))).toBe("https://basaltui.com/");
	});

	it("leaves production HTTPS apex and preview hosts alone", () => {
		expect(canonicalRedirect(new URL("https://basaltui.com/"))).toBeNull();
		expect(canonicalRedirect(new URL("http://localhost:7003/"))).toBeNull();
		expect(canonicalRedirect(new URL("https://basalt.dev.hexly.ai/"))).toBeNull();
		expect(isPreviewHost("basalt.dev.hexly.ai")).toBe(true);
		expect(isPreviewHost("basaltui.com")).toBe(false);
	});

	it("redirects legacy paths in a single hop across production and preview hosts", () => {
		expect(legacyRedirectPath("/ui/line")).toBe("/ui/chart");
		expect(legacyRedirectPath("/templates/")).toBe("/templates/agent-workspace");
		expect(legacyRedirectPath("/ui/overview/")).toBe("/ui");
		expect(legacyRedirectPath("/wearable")).toBe("/health");
		expect(legacyRedirectPath("/portfolio")).toBe("/banking");
		expect(legacyRedirectPath("/ui/flow")).toBeNull();
		expect(Object.keys(LEGACY_PATH_REDIRECTS).length).toBeGreaterThanOrEqual(15);

		expect(canonicalRedirect(new URL("http://www.basaltui.com/ui/line?ref=old"))).toBe(
			"https://basaltui.com/ui/chart?ref=old",
		);
		expect(canonicalRedirect(new URL("https://basaltui.com/templates/"))).toBe(
			"https://basaltui.com/templates/agent-workspace",
		);
		expect(canonicalRedirect(new URL("https://basalt.dev.hexly.ai/ui/overview/"))).toBe(
			"https://basalt.dev.hexly.ai/ui",
		);
	});

	it("marks source viewer routes noindex, nofollow", () => {
		expect(isSourceViewerPath("/ui/date-picker/source")).toBe(true);
		expect(isSourceViewerPath("/ui/button/source/")).toBe(true);
		expect(isSourceViewerPath("/ui/button")).toBe(false);
		expect(
			withSecurityHeaders(new Headers(), false, "/ui/date-picker/source").get("X-Robots-Tag"),
		).toBe("noindex, nofollow");
		expect(withSecurityHeaders(new Headers(), true, "/ui/button/source/").get("X-Robots-Tag")).toBe(
			"noindex, nofollow",
		);
	});

	it("adds security headers and skips HSTS on preview", () => {
		const production = withSecurityHeaders(new Headers(), false);
		expect(production.get("Strict-Transport-Security")).toBe(
			SECURITY_HEADERS["Strict-Transport-Security"],
		);
		expect(production.get("X-Content-Type-Options")).toBe("nosniff");
		expect(production.get("Content-Security-Policy")).toBe(CONTENT_SECURITY_POLICY);
		expect(production.get("Permissions-Policy")).toBe(SECURITY_HEADERS["Permissions-Policy"]);
		expect(production.get("Cross-Origin-Opener-Policy")).toBe("same-origin-allow-popups");
		expect(production.get("Cross-Origin-Resource-Policy")).toBe("same-origin");
		expect(production.get("X-Robots-Tag")).toBeNull();
		const preview = withSecurityHeaders(new Headers(), true);
		expect(preview.get("Strict-Transport-Security")).toBeNull();
		expect(preview.get("X-Robots-Tag")).toBe("noindex");
	});

	it("keeps CSP script hashes synced with index.html inline scripts and scopes CORP by path", () => {
		const html = readFileSync("index.html", "utf8");
		const hashes: string[] = [];
		for (const match of html.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/g)) {
			const attrs = match[1] ?? "";
			if (attrs.includes("src=") || attrs.includes("application/ld+json")) continue;
			hashes.push(`sha256-${createHash("sha256").update(match[2], "utf8").digest("base64")}`);
		}
		expect(hashes).toHaveLength(2);
		for (const hash of hashes) {
			expect(CONTENT_SECURITY_POLICY).toContain(`'${hash}'`);
		}
		expect(CONTENT_SECURITY_POLICY).not.toContain("'strict-dynamic'");
		const scriptDirective = CONTENT_SECURITY_POLICY.split(";")
			.map((entry) => entry.trim())
			.find((entry) => entry.startsWith("script-src "));
		expect(scriptDirective).not.toContain("'unsafe-inline'");

		for (const path of [
			"/opengraph-image.png",
			"/favicon.ico",
			"/favicon.png",
			"/apple-touch-icon.png",
			"/logo-128.png",
			"/logo-64.webp",
			"/landing/scene-hero-1600.avif",
			"/fonts/inter-latin.woff2",
		]) {
			expect(isCrossOriginAssetPath(path), path).toBe(true);
			expect(
				withSecurityHeaders(new Headers(), false, path).get("Cross-Origin-Resource-Policy"),
			).toBe("cross-origin");
		}
		for (const path of ["/", "/ui", "/api/live", "/assets/index.js"]) {
			expect(isCrossOriginAssetPath(path), path).toBe(false);
			expect(
				withSecurityHeaders(new Headers(), false, path).get("Cross-Origin-Resource-Policy"),
			).toBe("same-origin");
		}
	});

	it("assigns tiered Cache-Control headers for hashed bundles, static media, documents, and /api/live", () => {
		for (const path of ["/assets/index-abc123.js", "/assets/react-runtime-xyz.js"]) {
			expect(isImmutableAssetPath(path), path).toBe(true);
			expect(cacheControlForPath(path), path).toBe(IMMUTABLE_ASSET_CACHE_CONTROL);
			expect(withSecurityHeaders(new Headers(), false, path).get("Cache-Control"), path).toBe(
				"public, max-age=31536000, immutable",
			);
		}
		for (const path of [
			"/fonts/inter-latin.woff2",
			"/landing/scene-hero-1600.avif",
			"/logo-128.png",
			"/logo-64.webp",
			"/favicon.ico",
			"/favicon.png",
			"/favicon.svg",
			"/apple-touch-icon.png",
			"/opengraph-image.png",
		]) {
			expect(isStaticMediaPath(path), path).toBe(true);
			expect(cacheControlForPath(path), path).toBe(STATIC_MEDIA_CACHE_CONTROL);
			const value = withSecurityHeaders(new Headers(), false, path).get("Cache-Control");
			expect(value, path).toBe("public, max-age=604800, stale-while-revalidate=86400");
			expect(value, path).not.toContain("immutable");
		}
		for (const path of ["/", "/ui", "/ui/button", "/llms.txt", "/ui/button.md", "/robots.txt"]) {
			expect(cacheControlForPath(path), path).toBe(DOCUMENT_CACHE_CONTROL);
			expect(withSecurityHeaders(new Headers(), false, path).get("Cache-Control"), path).toBe(
				"public, max-age=0, must-revalidate",
			);
		}
		expect(cacheControlForPath("/api/live")).toBe("no-store");
		expect(withSecurityHeaders(new Headers(), false, "/api/live").get("Cache-Control")).toBe(
			"no-store",
		);
	});

	it("strips landing preload hints and SEO body from fallback HTML shells", () => {
		const html =
			'<html><head><!--landing:preload--><link rel="preload" href="/landing/scene-hero-1600.avif" /><!--/landing:preload--><link rel="preload" href="/fonts/inter-latin.woff2" /></head><body><div id="root"><!--seo:body--><div>landing</div><!--/seo:body--></div></body></html>';
		const stripped = stripLandingShell(html);
		expect(stripped).not.toContain("landing:preload");
		expect(stripped).not.toContain("scene-hero");
		expect(stripped).toContain("inter-latin.woff2");
		expect(stripped).toContain("<!--seo:body--><!--/seo:body-->");
		expect(stripped).not.toContain("<div>landing</div>");
	});
});
