import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { InlineConfig, PluginOption } from "vite";
import { CATALOG_COMPONENT_GUIDES } from "../src/pages/ui/catalog-guides";
import { prerenderHtml } from "./prerender";
import { prerenderMarkdown, verifyMarkdownCoverage } from "./prerender-markdown";

export const CF_OUTPUT_ASSETS_DIR = ".cloudflare/output/v1/workers/default/assets";

export function shellRuntimeChunk(id: string): string | undefined {
	if (
		id.includes("/node_modules/react/") ||
		id.includes("/node_modules/react-dom/") ||
		id.includes("/node_modules/scheduler/")
	) {
		return "react-runtime";
	}
}

export function showcaseBuildConfig({
	write = true,
	plugins = [],
}: {
	write?: boolean;
	plugins?: PluginOption[];
} = {}): InlineConfig {
	return {
		configFile: path.resolve("vite.config.ts"),
		plugins,
		build: {
			write,
			manifest: true,
			rollupOptions: {
				output: {
					manualChunks: shellRuntimeChunk,
				},
			},
		},
	};
}

export async function buildShowcaseApp({
	logLevel,
}: {
	logLevel?: "info" | "warn" | "error" | "silent";
} = {}) {
	const args = [path.resolve("node_modules/vite/bin/vite.js"), "build"];
	if (logLevel) {
		args.push("--logLevel", logLevel);
	}
	execFileSync("node", args, { stdio: "inherit" });
}

if (import.meta.main) {
	await buildShowcaseApp();
	const assetsDir = path.resolve(CF_OUTPUT_ASSETS_DIR);
	prerenderHtml(assetsDir, readFileSync(path.join(assetsDir, "index.html"), "utf8"));
	await prerenderMarkdown({
		distDir: assetsDir,
		repoRoot: path.resolve("."),
		guides: CATALOG_COMPONENT_GUIDES,
	});
	verifyMarkdownCoverage(assetsDir);
}
