import { readFileSync } from "node:fs";
import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type PluginOption } from "vite";

function getVersion(): string {
	const pkg = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf-8"));
	return pkg.version as string;
}

function applyPreviewHeaders(res: { setHeader: (name: string, value: string) => void }) {
	res.setHeader("X-Robots-Tag", "noindex");
	res.setHeader("Link", '<https://basaltui.com/llms.txt>; rel="service-doc"; type="text/plain"');
}

function stripNonRootLandingShell(html: string, originalUrl?: string): string {
	if (!originalUrl) return html;
	const pathname = originalUrl.split("?")[0];
	if (pathname === "/" || pathname === "/index.html") return html;
	return html
		.replace(/\s*<!--landing:preload-->[\s\S]*?<!--\/landing:preload-->/g, "")
		.replace(/<!--seo:body-->[\s\S]*?<!--\/seo:body-->/, "<!--seo:body--><!--/seo:body-->");
}

/** Dev-server middleware for /api/live and /live.json, plus build-time static live.json emit */
function apiLivePlugin(): PluginOption {
	return {
		name: "api-live",
		transformIndexHtml: {
			order: "pre",
			handler(html, ctx) {
				return stripNonRootLandingShell(html, ctx.originalUrl);
			},
		},
		configureServer(server) {
			server.middlewares.use((_req, res, next) => {
				applyPreviewHeaders(res);
				next();
			});
			const serveLive = (
				_req: unknown,
				res: { setHeader: (name: string, value: string) => void; end: (body: string) => void },
			) => {
				res.setHeader("Content-Type", "application/json; charset=utf-8");
				res.setHeader("Cache-Control", "no-store");
				res.setHeader("X-Robots-Tag", "noindex");
				res.end(JSON.stringify({ status: "ok", version: getVersion() }));
			};
			server.middlewares.use("/api/live", (_req, res) => {
				res.statusCode = 301;
				res.setHeader("Location", "/live.json");
				res.end();
			});
			server.middlewares.use("/live.json", serveLive);
		},
		configurePreviewServer(server) {
			server.middlewares.use((_req, res, next) => {
				applyPreviewHeaders(res);
				next();
			});
		},
		generateBundle() {
			if (this.environment && this.environment.name !== "client") {
				return;
			}
			this.emitFile({
				type: "asset",
				fileName: "live.json",
				source: JSON.stringify({ status: "ok", version: getVersion() }),
			});
		},
	};
}

function shellRuntimeChunk(id: string): string | undefined {
	const normalized = id.replace(/\\/g, "/");
	if (!normalized.includes("/node_modules/")) {
		return undefined;
	}
	if (
		normalized.includes("/node_modules/react/") ||
		normalized.includes("/node_modules/react-dom/") ||
		normalized.includes("/node_modules/scheduler/")
	) {
		return "react-runtime";
	}
	if (
		normalized.includes("/node_modules/react-router/") ||
		normalized.includes("/node_modules/@remix-run/route-pattern/") ||
		normalized.includes("/node_modules/cookie-es/")
	) {
		return "router";
	}
	if (
		normalized.includes("/node_modules/recharts/") ||
		normalized.includes("/node_modules/victory-vendor/") ||
		normalized.includes("/node_modules/d3-") ||
		normalized.includes("/node_modules/decimal.js-light/") ||
		normalized.includes("/node_modules/es-toolkit/") ||
		normalized.includes("/node_modules/eventemitter3/") ||
		normalized.includes("/node_modules/immer/") ||
		normalized.includes("/node_modules/internmap/") ||
		normalized.includes("/node_modules/react-is/") ||
		normalized.includes("/node_modules/react-redux/") ||
		normalized.includes("/node_modules/redux/") ||
		normalized.includes("/node_modules/redux-thunk/") ||
		normalized.includes("/node_modules/@reduxjs/toolkit/") ||
		normalized.includes("/node_modules/reselect/") ||
		normalized.includes("/node_modules/tiny-invariant/") ||
		normalized.includes("/node_modules/use-sync-external-store/")
	) {
		return "recharts";
	}
	if (normalized.includes("/node_modules/lucide-react/")) {
		return "lucide-icons";
	}
	// Keep tiny Button/Slot helpers outside the heavy overlay/tooltip radix chunk so "/" stays lean.
	if (
		(normalized.includes("/node_modules/@radix-ui/") &&
			!normalized.includes("/node_modules/@radix-ui/react-slot/") &&
			!normalized.includes("/node_modules/@radix-ui/react-compose-refs/") &&
			!normalized.includes("/node_modules/@radix-ui/utils/dist/type-checking") &&
			!normalized.includes("/node_modules/@radix-ui/utils/dist/react") &&
			!normalized.includes("/node_modules/@radix-ui/utils/dist/aria")) ||
		normalized.includes("/node_modules/@floating-ui/") ||
		normalized.includes("/node_modules/aria-hidden/") ||
		normalized.includes("/node_modules/react-remove-scroll") ||
		normalized.includes("/node_modules/react-style-singleton/") ||
		normalized.includes("/node_modules/tslib/") ||
		normalized.includes("/node_modules/use-callback-ref/") ||
		normalized.includes("/node_modules/use-sidecar/") ||
		normalized.includes("/node_modules/get-nonce/")
	) {
		return "radix-ui";
	}
}

// https://vitejs.dev/config/
export default defineConfig(({ command, isPreview }) => {
	// @cloudflare/config requires Node.js (throws under Bun), and Vitest tests use
	// Vite's runnable Node `ssr` environment via `server.ssrLoadModule(...)`.
	// During `vite` dev, the edge Worker stamps production hash-only CSP headers that
	// block Vite's injected `/@react-refresh` inline script, leaving routes blank.
	const useCloudflare =
		(command === "build" || Boolean(isPreview)) &&
		!process.versions.bun &&
		!process.env.VITEST &&
		process.env.BASALT_DISABLE_CLOUDFLARE_PLUGIN !== "1";

	return {
		server: {
			host: "::",
			port: 7003,
			allowedHosts: ["basalt.dev.hexly.ai"],
			watch: {
				ignored: ["**/coverage/**"],
			},
			hmr: {
				overlay: false,
			},
		},
		environments: {
			client: {
				build: {
					manifest: true,
					rolldownOptions: {
						output: {
							codeSplitting: {
								includeDependenciesRecursively: false,
								groups: [{ name: (id) => shellRuntimeChunk(id) }],
							},
						},
					},
				},
			},
		},
		plugins: [tailwindcss(), react(), apiLivePlugin(), ...(useCloudflare ? [cloudflare()] : [])],
		resolve: {
			alias: [
				{
					find: "@nocoo/basalt/icons",
					replacement: path.resolve(import.meta.dirname, "./packages/basalt/src/icons.ts"),
				},
				{
					find: "@nocoo/basalt/primitives",
					replacement: path.resolve(import.meta.dirname, "./packages/basalt/src/primitives"),
				},
				{
					find: "@nocoo/basalt/components",
					replacement: path.resolve(import.meta.dirname, "./packages/basalt/src/components"),
				},
				{
					find: "@nocoo/basalt/providers",
					replacement: path.resolve(import.meta.dirname, "./packages/basalt/src/providers"),
				},
				{
					find: "@nocoo/basalt",
					replacement: path.resolve(import.meta.dirname, "./packages/basalt/src/index.ts"),
				},
				{ find: "@", replacement: path.resolve(import.meta.dirname, "./src") },
			],
			dedupe: ["react", "react-dom", "react/jsx-runtime", "@radix-ui/react-tooltip"],
		},
	};
});
