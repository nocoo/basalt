import { readFileSync } from "node:fs";
import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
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

/** Dev-server middleware that serves GET /api/live and preview crawler headers */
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
			server.middlewares.use("/api/live", (_req, res) => {
				res.setHeader("Content-Type", "application/json");
				res.end(JSON.stringify({ status: "ok", version: getVersion() }));
			});
		},
		configurePreviewServer(server) {
			server.middlewares.use((_req, res, next) => {
				applyPreviewHeaders(res);
				next();
			});
		},
	};
}

function shellRuntimeChunk(id: string): string | undefined {
	if (
		id.includes("/node_modules/react/") ||
		id.includes("/node_modules/react-dom/") ||
		id.includes("/node_modules/scheduler/")
	) {
		return "react-runtime";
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
					rollupOptions: {
						output: {
							manualChunks: shellRuntimeChunk,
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
