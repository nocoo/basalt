export const APEX_HOST = "basaltui.com";

export const INLINE_SCRIPT_HASHES = [
	"sha256-D6OmfAhsbP/lba5sPApvo0Qz4dD3KX9yJ+D0nmhYs3U=",
	"sha256-2kDh5TTpi4+pKniLasm5+a5FywWrC6p25mj5iCT6E78=",
] as const;

export const CONTENT_SECURITY_POLICY = [
	"default-src 'self'",
	"base-uri 'none'",
	"object-src 'none'",
	"frame-ancestors 'self'",
	"frame-src 'self'",
	"form-action 'self'",
	"img-src 'self' data: blob:",
	"font-src 'self'",
	"style-src 'self' 'unsafe-inline'",
	`script-src 'self' ${INLINE_SCRIPT_HASHES.map((hash) => `'${hash}'`).join(" ")}`,
].join("; ");

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
	"Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "SAMEORIGIN",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Content-Security-Policy": CONTENT_SECURITY_POLICY,
	"Permissions-Policy":
		"camera=(), geolocation=(), microphone=(), focus-without-user-activation=()",
	"Cross-Origin-Opener-Policy": "same-origin-allow-popups",
	"Cross-Origin-Resource-Policy": "same-origin",
};

export const IMMUTABLE_ASSET_CACHE_CONTROL = "public, max-age=31536000, immutable";
export const STATIC_MEDIA_CACHE_CONTROL = "public, max-age=604800, stale-while-revalidate=86400";
export const DOCUMENT_CACHE_CONTROL = "public, max-age=0, must-revalidate";

const CROSS_ORIGIN_PUBLIC_ASSETS = new Set([
	"/opengraph-image.png",
	"/favicon.ico",
	"/favicon.png",
	"/apple-touch-icon.png",
]);

const MACHINE_DOC_PATHS = new Set(["/llms.txt", "/llms-full.txt", "/ai.txt", "/md-catalog.json"]);

export function isCrossOriginAssetPath(pathname: string): boolean {
	return (
		CROSS_ORIGIN_PUBLIC_ASSETS.has(pathname) ||
		/^\/logo-[^/]+\.(?:png|webp)$/.test(pathname) ||
		pathname.startsWith("/landing/") ||
		pathname.startsWith("/fonts/")
	);
}

export function isImmutableAssetPath(pathname: string): boolean {
	return pathname.startsWith("/assets/");
}

export function isStaticMediaPath(pathname: string): boolean {
	return isCrossOriginAssetPath(pathname) || /^\/favicon\.[^/]+$/.test(pathname);
}

export function cacheControlForPath(pathname: string): string {
	if (pathname === "/api/live") {
		return "no-store";
	}
	if (isImmutableAssetPath(pathname)) {
		return IMMUTABLE_ASSET_CACHE_CONTROL;
	}
	if (isStaticMediaPath(pathname)) {
		return STATIC_MEDIA_CACHE_CONTROL;
	}
	return DOCUMENT_CACHE_CONTROL;
}

export function stripLandingShell(html: string): string {
	return html
		.replace(/\s*<!--landing:preload-->[\s\S]*?<!--\/landing:preload-->/g, "")
		.replace(/<!--seo:body-->[\s\S]*?<!--\/seo:body-->/, "<!--seo:body--><!--/seo:body-->");
}

export function isMarkdownPath(pathname: string): boolean {
	return pathname.endsWith(".md");
}

export function isMachineDocPath(pathname: string): boolean {
	return isMarkdownPath(pathname) || MACHINE_DOC_PATHS.has(pathname);
}

export function isSourceViewerPath(pathname: string): boolean {
	return /^\/ui\/[^/]+\/source\/?$/.test(pathname);
}

export function isPreviewHost(hostname: string): boolean {
	const host = hostname.toLowerCase().split(":")[0];
	return (
		host === "localhost" ||
		host === "127.0.0.1" ||
		host === "::1" ||
		host.endsWith(".hexly.ai") ||
		host.endsWith(".workers.dev")
	);
}

export const LEGACY_PATH_REDIRECTS: Readonly<Record<string, string>> = {
	"/ui/line": "/ui/chart",
	"/ui/sparkline": "/ui/chart",
	"/ui/gauge": "/ui/chart",
	"/ui/timeseries": "/ui/chart",
	"/ui/bullet": "/ui/chart",
	"/ui/custom-chart": "/ui/chart",
	"/ui/stacked-bar": "/ui/chart",
	"/ui/slot-bar": "/ui/chart",
	"/ui/input-area": "/ui/textarea",
	"/ui/skeleton-line": "/ui/skeleton",
	"/ui/stat-strip": "/ui/stat-card",
	"/templates": "/templates/agent-workspace",
	"/ui/overview": "/ui",
	"/wearable": "/health",
	"/portfolio": "/banking",
};

export function legacyRedirectPath(pathname: string): string | null {
	const normalized =
		pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
	return LEGACY_PATH_REDIRECTS[normalized] ?? null;
}

export function canonicalRedirect(url: URL): string | null {
	const hostname = url.hostname.toLowerCase();
	const next = new URL(url.toString());
	let changed = false;
	if (!isPreviewHost(hostname)) {
		if (next.protocol === "http:") {
			next.protocol = "https:";
			changed = true;
		}
		if (hostname === `www.${APEX_HOST}`) {
			next.hostname = APEX_HOST;
			changed = true;
		}
	}
	const legacyTarget = legacyRedirectPath(next.pathname);
	if (legacyTarget) {
		next.pathname = legacyTarget;
		changed = true;
	}
	return changed ? next.toString() : null;
}

export function withSecurityHeaders(
	headers: Headers,
	preview: boolean,
	pathname?: string,
): Headers {
	const next = new Headers(headers);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		if (name === "Strict-Transport-Security" && preview) {
			continue;
		}
		next.set(name, value);
	}
	if (pathname) {
		next.set("Cache-Control", cacheControlForPath(pathname));
	}
	if (pathname && isCrossOriginAssetPath(pathname)) {
		next.set("Cross-Origin-Resource-Policy", "cross-origin");
	}
	if (pathname && isMachineDocPath(pathname)) {
		next.set("Access-Control-Allow-Origin", "*");
	}
	if (pathname && isMarkdownPath(pathname)) {
		next.set("Content-Type", "text/markdown; charset=utf-8");
	}
	if (pathname && isSourceViewerPath(pathname)) {
		next.set("X-Robots-Tag", "noindex, nofollow");
	} else if (preview) {
		next.set("X-Robots-Tag", "noindex");
	}
	return next;
}
