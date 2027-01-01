import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, webkit } from "playwright";
import { build } from "vite";
import { showcaseBuildConfig } from "./catalog-page-status-build";
import { assertNoPageFaults, attachPageFaults } from "./consumer-browser";
import { allocatePort, startHttpServer, stopChild } from "./consumer-http";
import { assertFocusBoundaries } from "./showcase-focus";
import { assertMobileLayouts } from "./showcase-mobile-layouts";

const root = mkdtempSync(join(tmpdir(), "basalt-mobile-layouts-"));
const prevDisableCfPlugin = process.env.BASALT_DISABLE_CLOUDFLARE_PLUGIN;
process.env.BASALT_DISABLE_CLOUDFLARE_PLUGIN = "1";
try {
	await build({
		...showcaseBuildConfig(),
		logLevel: "warn",
		build: { outDir: join(root, "dist"), emptyOutDir: true },
	});
	const port = await allocatePort();
	const url = `http://127.0.0.1:${port}`;
	const { child } = await startHttpServer({
		cwd: process.cwd(),
		command: "node",
		args: [
			resolve("node_modules/vite/bin/vite.js"),
			"preview",
			"--host",
			"127.0.0.1",
			"--port",
			String(port),
			"--strictPort",
			"--bypass-lock",
			"--outDir",
			join(root, "dist"),
		],
		url,
	});
	try {
		const results = await Promise.all(
			[chromium, webkit].map(async (engine) => {
				if (!existsSync(engine.executablePath()))
					throw new Error(
						`Install pinned ${engine.name()} with playwright install ${engine.name()}`,
					);
				const browser = await engine.launch();
				try {
					const context = await browser.newContext();
					const page = await context.newPage();
					const faults = attachPageFaults(page);
					const evidence = await assertMobileLayouts(page, url);
					page.setDefaultTimeout(20_000);
					const focus = await assertFocusBoundaries(page, url);
					assertNoPageFaults(faults);
					return {
						engine: engine.name(),
						version: browser.version(),
						evidence,
						focus,
						physicalIPhone: "manual verification required",
					};
				} finally {
					await browser.close();
				}
			}),
		);
		for (const result of results) {
			console.log(JSON.stringify(result));
		}
	} finally {
		await stopChild(child);
	}
} finally {
	if (prevDisableCfPlugin === undefined) {
		delete process.env.BASALT_DISABLE_CLOUDFLARE_PLUGIN;
	} else {
		process.env.BASALT_DISABLE_CLOUDFLARE_PLUGIN = prevDisableCfPlugin;
	}
	rmSync(root, { recursive: true, force: true });
}
