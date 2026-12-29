import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { InlineConfig, PluginOption } from "vite";
import { CATALOG_COMPONENT_GUIDES } from "../src/pages/ui/catalog-guides";
import { prerenderHtml } from "./prerender";
import { prerenderMarkdown, verifyMarkdownCoverage } from "./prerender-markdown";

export const CF_OUTPUT_ASSETS_DIR = ".cloudflare/output/v1/workers/default/assets";

export function shellRuntimeChunk(id: string): string | undefined {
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
			rolldownOptions: {
				output: {
					codeSplitting: {
						includeDependenciesRecursively: false,
						groups: [{ name: (id) => shellRuntimeChunk(id) }],
					},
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
