import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderPromptsMd as renderSitePromptsMd } from "@/lib/site";
import {
	AGENT_PROMPTS,
	AGENT_TRIAGE_RULES,
	BARE_CONTROL_REPLACEMENTS,
	BARE_CONTROL_SCAN_ARGS,
	CARD_OVERRIDE_SCAN_ARGS,
	COMPONENT_OVERRIDE_SCAN_ARGS,
	CONTROL_BORDER_OVERRIDE_SCAN_ARGS,
	CSS_PRUNING_CHECKS,
	DESIGN_CONTRACT_ZONES,
	getAgentPrompt,
	getAgentPrompts,
	getTriageScript,
	MOBILE_FIXED_BOTTOM_SCAN_ARGS,
	MOBILE_HANDROLLED_DRAWER_SCAN_ARGS,
	MOBILE_ISLAND_OVERFLOW_SCAN_ARGS,
	MOBILE_VIEWPORT_UNIT_SCAN_ARGS,
	PALETTE_SHADOW_GLASS_SCAN_ARGS,
	PRIMITIVE_RADIUS_SCAN_ARGS,
	renderPromptsMd,
	RESPONSIVE_GRID_SCAN_ARGS,
	SOLID_INK_SCAN_ARGS,
	UNIVERSAL_ROUTER_PROMPT,
} from "@/models/agent-prompts";

interface RegistryModule {
	importPath: string;
	symbols: { name: string; isValue: boolean }[];
}

interface RegistryFile {
	modules: RegistryModule[];
}

function runShell(script: string, cwd: string) {
	return spawnSync("bash", ["-c", script], { cwd, encoding: "utf8" });
}

function hasRipgrep(): boolean {
	return spawnSync("rg", ["--version"], { encoding: "utf8" }).status === 0;
}

describe("agent-prompts model", () => {
	it("exposes onboard, upgrade, and clean-usage prompts with 6 Do/Don't design zones", () => {
		expect(AGENT_PROMPTS.map((entry) => entry.id)).toEqual(["onboard", "upgrade", "clean-usage"]);
		expect(DESIGN_CONTRACT_ZONES.map((zone) => zone.id)).toEqual([
			"corners",
			"spacing",
			"cards",
			"surfaces",
			"primitives",
			"mobile",
		]);

		const onboard = getAgentPrompt("onboard");
		expect(onboard.prompt).toContain('@import "@nocoo/basalt/styles";');
		expect(onboard.prompt).toContain("LinkProvider");
		expect(onboard.prompt).toContain("ai/registry.json");
		expect(onboard.prompt).toContain("LayerCard.Well");
		expect(onboard.prompt).toContain('titleAs="span"');
		expect(onboard.prompt).toContain('Preserve explicit `type="button"`');
		expect(onboard.prompt.indexOf("## 1. Verify Prerequisites & Install First")).toBeLessThan(
			onboard.prompt.indexOf("## 2. Read Installed Ground Truth"),
		);

		const upgrade = getAgentPrompt("upgrade");
		expect(upgrade.prompt).toContain("<select>");
		expect(upgrade.prompt).toContain("text-basalt-danger-solid");
		expect(upgrade.prompt).toContain("LayerCard.Empty");
		expect(upgrade.prompt).toContain("!important");
		expect(upgrade.prompt).toContain('Preserve explicit `type="button"`');
		expect(upgrade.prompt).toContain("<SelectTrigger");
		for (const check of CSS_PRUNING_CHECKS) {
			expect(upgrade.prompt).toContain(check.rgArgs);
		}
		for (const row of BARE_CONTROL_REPLACEMENTS) {
			for (const target of row.targets) {
				expect(upgrade.prompt).toContain(target.symbol);
				expect(upgrade.prompt).toContain(target.importPath);
			}
		}

		const cleanUsage = getAgentPrompt("clean-usage");
		expect(cleanUsage.prompt).toContain(COMPONENT_OVERRIDE_SCAN_ARGS);
		expect(cleanUsage.prompt).toContain('Preserve explicit `type="button"`');
		for (const zone of DESIGN_CONTRACT_ZONES) {
			expect(cleanUsage.prompt).toContain(zone.title);
			for (const check of zone.auditCommands) {
				expect(cleanUsage.prompt).toContain(check.rgArgs);
			}
			expect(zone.auditScript).toContain("SCAN_ERRORS=0");
			expect(zone.fixPrompt).toContain("Scope & safety guardrails");
			expect(zone.fixPrompt).toContain("exempt marketing/landing compositions");
			expect(zone.fixPrompt).toContain("Review functional, layout, and state-driven classes");
		}
	});

	it("throws for an unknown prompt id", () => {
		// @ts-expect-error testing invalid runtime id
		expect(() => getAgentPrompt("unknown")).toThrow(/Unknown agent prompt id/);
	});

	it("validates every bare-control replacement symbol and subpath against ai/registry.json", () => {
		const registry = JSON.parse(
			readFileSync(path.join(process.cwd(), "packages/basalt/ai/registry.json"), "utf8"),
		) as RegistryFile;
		const moduleValues = new Map<string, Set<string>>();
		for (const mod of registry.modules) {
			const values = new Set(mod.symbols.filter((s) => s.isValue).map((s) => s.name));
			moduleValues.set(mod.importPath, values);
		}

		const coveredSymbols = new Set<string>();
		for (const row of BARE_CONTROL_REPLACEMENTS) {
			expect(row.targets.length).toBeGreaterThan(0);
			for (const target of row.targets) {
				const exported = moduleValues.get(target.importPath);
				expect(exported, `Missing module ${target.importPath}`).toBeDefined();
				expect(
					exported?.has(target.symbol),
					`Symbol ${target.symbol} not exported as value from ${target.importPath}`,
				).toBe(true);
				coveredSymbols.add(target.symbol);
			}
		}

		for (const required of [
			"Select",
			"Combobox",
			"MultiSelect",
			"DropdownMenu",
			"Popover",
			"Tooltip",
			"Tabs",
			"Accordion",
			"Collapsible",
			"SegmentControl",
			"ToggleGroup",
			"Table",
			"DataTable",
			"TablePager",
			"FileDropzone",
			"UploadQueue",
			"Toaster",
			"toast",
		]) {
			expect(coveredSymbols.has(required), `Expected ${required} in replacement map`).toBe(true);
		}
	});

	it("keeps prompts.md, packages/basalt/ai/PROMPTS.md, GFM tables, and markers strictly valid", () => {
		const rendered = renderPromptsMd();
		expect(rendered).toBe(renderSitePromptsMd());

		const publicPrompts = readFileSync(path.join(process.cwd(), "public/prompts.md"), "utf8");
		const packagePrompts = readFileSync(
			path.join(process.cwd(), "packages/basalt/ai/PROMPTS.md"),
			"utf8",
		);
		expect(publicPrompts).toBe(rendered);
		expect(packagePrompts).toBe(rendered);
		expect(rendered).toContain("## Agent Situation Triage (Read This First)");
		expect(rendered).toContain(
			`<!-- prompt:router:start -->\n${UNIVERSAL_ROUTER_PROMPT}\n<!-- prompt:router:end -->`,
		);
		expect(AGENT_TRIAGE_RULES.map((rule) => rule.caseId)).toEqual(["A", "B", "C"]);

		// Never chain rg calls with && anywhere in rendered markdown or fix prompts
		expect(rendered).not.toMatch(/rg [^\n]+&&\s*rg /);
		for (const zone of DESIGN_CONTRACT_ZONES) {
			expect(zone.auditScript).not.toMatch(/rg [^\n]+&&\s*rg /);
			expect(zone.fixPrompt).not.toMatch(/rg [^\n]+&&\s*rg /);
		}

		// Every GFM triage table row must have exactly 4 cells (5 unescaped | characters)
		const triageTableLines = rendered
			.split("\n")
			.filter((line) => line.startsWith("| Case ") || line.startsWith("| Case |"));
		expect(triageTableLines).toHaveLength(4);
		for (const row of triageTableLines) {
			expect(row.split("|").length - 1, `Malformed GFM table row: ${row}`).toBe(5);
		}

		// Every <!-- prompt:<id>:start --> and :end --> marker must appear strictly once
		for (const id of ["router", "onboard", "upgrade", "clean-usage"]) {
			const startMatches = rendered.match(new RegExp(`<!-- prompt:${id}:start -->`, "g")) ?? [];
			const endMatches = rendered.match(new RegExp(`<!-- prompt:${id}:end -->`, "g")) ?? [];
			expect(startMatches, `Expected single start marker for ${id}`).toHaveLength(1);
			expect(endMatches, `Expected single end marker for ${id}`).toHaveLength(1);
		}

		for (const entry of getAgentPrompts()) {
			expect(rendered).toContain(
				`<!-- prompt:${entry.id}:start -->\n${entry.prompt}\n<!-- prompt:${entry.id}:end -->`,
			);
		}
	});

	it("executes the triage script accurately for non-consumers and hoisted ESM monorepo apps", () => {
		const tmp = mkdtempSync(path.join(os.tmpdir(), "basalt-triage-test-"));
		try {
			const triageScript = getTriageScript("3.8.0");

			// Case A: repo without @nocoo/basalt (even with unrelated overrides)
			const caseADir = path.join(tmp, "plain-app");
			mkdirSync(caseADir, { recursive: true });
			writeFileSync(
				path.join(caseADir, "package.json"),
				JSON.stringify({
					name: "plain-app",
					type: "module",
					dependencies: { react: "^19.0.0" },
					overrides: { "@nocoo/basalt": "3.8.0" },
				}),
			);
			const resA = runShell(triageScript, caseADir);
			expect(resA.status).toBe(0);
			expect(resA.stdout).toContain("declared: NONE");
			expect(resA.stdout).toContain("declaredIn: NONE");
			expect(resA.stdout).toContain("installed: NOT_INSTALLED");

			// Optional-only consumer declaration must be detected (not misclassified as NONE)
			const optionalDir = path.join(tmp, "optional-app");
			mkdirSync(optionalDir, { recursive: true });
			writeFileSync(
				path.join(optionalDir, "package.json"),
				JSON.stringify({
					name: "optional-app",
					type: "module",
					dependencies: { react: "^19.0.0" },
					optionalDependencies: { "@nocoo/basalt": "^3.8.0" },
				}),
			);
			const resOpt = runShell(triageScript, optionalDir);
			expect(resOpt.status).toBe(0);
			expect(resOpt.stdout).toContain("declared: ^3.8.0");
			expect(resOpt.stdout).toContain("declaredIn: optionalDependencies");
			expect(resOpt.stdout).toContain("installed: NOT_INSTALLED");

			// Empty-string wildcard spec in dependencies must NOT be misclassified as NONE
			const wildcardDir = path.join(tmp, "wildcard-app");
			mkdirSync(wildcardDir, { recursive: true });
			writeFileSync(
				path.join(wildcardDir, "package.json"),
				JSON.stringify({
					name: "wildcard-app",
					type: "module",
					dependencies: { react: "^19.0.0", "@nocoo/basalt": "" },
				}),
			);
			const resWildcard = runShell(triageScript, wildcardDir);
			expect(resWildcard.status).toBe(0);
			expect(resWildcard.stdout).toContain("declared: *");
			expect(resWildcard.stdout).toContain("declaredIn: dependencies");

			// optionalDependencies takes precedence over dependencies when both declare @nocoo/basalt
			const dualDeclDir = path.join(tmp, "dual-decl-app");
			mkdirSync(dualDeclDir, { recursive: true });
			writeFileSync(
				path.join(dualDeclDir, "package.json"),
				JSON.stringify({
					name: "dual-decl-app",
					type: "module",
					dependencies: { react: "^19.0.0", "@nocoo/basalt": "^3.7.0" },
					optionalDependencies: { "@nocoo/basalt": "3.8.0" },
				}),
			);
			const resDual = runShell(triageScript, dualDeclDir);
			expect(resDual.status).toBe(0);
			expect(resDual.stdout).toContain("declared: 3.8.0");
			expect(resDual.stdout).toContain("declaredIn: optionalDependencies");

			// Case B/C: monorepo app with hoisted ESM-only @nocoo/basalt (exports omits ./package.json)
			const monoRoot = path.join(tmp, "mono");
			const webDir = path.join(monoRoot, "apps/web");
			const basaltDir = path.join(monoRoot, "node_modules/@nocoo/basalt");
			mkdirSync(path.join(basaltDir, "dist"), { recursive: true });
			mkdirSync(webDir, { recursive: true });
			writeFileSync(
				path.join(basaltDir, "package.json"),
				JSON.stringify({
					name: "@nocoo/basalt",
					version: "3.8.0",
					type: "module",
					exports: { ".": { import: "./dist/index.js" } },
				}),
			);
			writeFileSync(path.join(basaltDir, "dist/index.js"), "export const ok = true;\n");
			writeFileSync(
				path.join(webDir, "package.json"),
				JSON.stringify({
					name: "@mono/web",
					type: "module",
					dependencies: { react: "^19.0.0", "@nocoo/basalt": "^3.8.0" },
				}),
			);
			const resMono = runShell(triageScript, webDir);
			expect(resMono.status).toBe(0);
			expect(resMono.stdout).toContain("declared: ^3.8.0");
			expect(resMono.stdout).toContain("installed: 3.8.0");
			expect(resMono.stdout).toContain(basaltDir);
		} finally {
			rmSync(tmp, { recursive: true, force: true });
		}
	});

	it.skipIf(!hasRipgrep())(
		"executes scan patterns accurately with ripgrep (precision, multiline JSX, zero-match continuation)",
		() => {
			const tmp = mkdtempSync(path.join(os.tmpdir(), "basalt-rg-test-"));
			try {
				mkdirSync(path.join(tmp, "app"), { recursive: true });
				writeFileSync(
					path.join(tmp, "app/Sample.tsx"),
					[
						'export const okSolidFg = "bg-basalt-danger-solid text-basalt-danger-solid-foreground";',
						'export const badSolidInk = "text-basalt-danger-solid";',
						'export const badDarkSolidInk = "dark:text-basalt-danger-solid/80";',
						'export const badPalette = "text-lime-500 bg-white bg-black backdrop-blur-md";',
						'export const okPalette = "bg-basalt-card shadow-basalt-card";',
						"export const bareRoles = <div role={\"menu\"}><span role='switch' /><select /></div>;",
						"export const multilineOverride = (",
						"  <Button",
						"    onClick={() => save()}",
						'    className="rounded-xl bg-white"',
						"  >",
						"    Save",
						"  </Button>",
						");",
						"export const slotOverride = <LayerCard.Body className='p-6' />;",
						"export const genericOverride = <DataTable<Row> className='p-4' />;",
						"export const cleanCardWithChild = (",
						"  <LayerCard>",
						'    <div className="bg-basalt-well rounded-basalt-sm" />',
						"  </LayerCard>",
						");",
						"export const badCardOverride = (",
						"  <LayerCard",
						'    className="border shadow-md"',
						"  />",
						");",
						"export const badControlBorder = (",
						"  <Button",
						'    variant="outline"',
						'    className="border-basalt-border"',
						"  >Tags</Button>",
						");",
						"export const okDivider = <div className='border-t border-basalt-border' />;",
						"export const badViewport = <div className='min-h-screen' />;",
						"export const okViewport = <div className='min-h-dvh' />;",
						"export const badIslandOverflow = <ContentIsland className='overflow-auto' />;",
						"export const okIslandOverflow = <ContentIsland className='md:overflow-hidden' />;",
						"export const badFixedBottom = <div className='fixed bottom-4 right-4' />;",
						"export const okFixedBottom = <div className='fixed bottom-[calc(var(--basalt-space-4)+var(--basalt-safe-bottom))]' />;",
						"export const badLeftSheet = <SheetContent side='left' className='p-0' />;",
						'export const responsiveGrid = <div className="grid gap-basalt-layout sm:grid-cols-2" />;',
					].join("\n"),
				);

				// SOLID_INK_SCAN_ARGS: matches solid ink misuse, excludes *-solid-foreground
				const solidRes = runShell(`rg ${SOLID_INK_SCAN_ARGS} app`, tmp);
				expect(solidRes.status).toBe(0);
				expect(solidRes.stdout).toContain("badSolidInk");
				expect(solidRes.stdout).toContain("badDarkSolidInk");
				expect(solidRes.stdout).not.toContain("okSolidFg");

				// PALETTE_SHADOW_GLASS_SCAN_ARGS: test each token independently so none masks another
				const palettePositives = [
					"text-lime-500",
					"bg-white",
					"bg-black",
					"shadow-md",
					"backdrop-blur",
					"backdrop-blur-md",
					"backdrop-blur-[8px]",
					"dark:backdrop-blur-sm",
				];
				for (const token of palettePositives) {
					const tokenFile = path.join(tmp, "app/TokenCheck.tsx");
					writeFileSync(tokenFile, `export const cls = "${token}";\n`);
					const res = runShell(`rg ${PALETTE_SHADOW_GLASS_SCAN_ARGS} app/TokenCheck.tsx`, tmp);
					expect(res.status, `Expected palette/glass scan to match ${token}`).toBe(0);
				}
				const paletteNegatives = [
					"bg-basalt-card",
					"shadow-basalt-card",
					"my-backdrop-blur",
					"backdrop-blurry",
				];
				for (const token of paletteNegatives) {
					const tokenFile = path.join(tmp, "app/TokenCheck.tsx");
					writeFileSync(tokenFile, `export const cls = "${token}";\n`);
					const res = runShell(`rg ${PALETTE_SHADOW_GLASS_SCAN_ARGS} app/TokenCheck.tsx`, tmp);
					expect(res.status, `Expected palette/glass scan NOT to match ${token}`).toBe(1);
				}
				rmSync(path.join(tmp, "app/TokenCheck.tsx"), { force: true });

				// BARE_CONTROL_SCAN_ARGS: catches JSX expression roles, single quotes, and bare tags
				const bareRes = runShell(`rg ${BARE_CONTROL_SCAN_ARGS} app`, tmp);
				expect(bareRes.status).toBe(0);
				expect(bareRes.stdout).toContain("bareRoles");

				// COMPONENT_OVERRIDE_SCAN_ARGS: catches multiline + arrow prop + slots + generics without bleeding across >
				const compRes = runShell(`rg ${COMPONENT_OVERRIDE_SCAN_ARGS} app`, tmp);
				expect(compRes.status).toBe(0);
				expect(compRes.stdout).toContain("onClick={() => save()}");
				expect(compRes.stdout).toContain('className="rounded-xl bg-white"');
				expect(compRes.stdout).toContain("slotOverride");
				expect(compRes.stdout).toContain("genericOverride");
				expect(compRes.stdout).not.toContain("bg-basalt-well");

				// PRIMITIVE_RADIUS_SCAN_ARGS: catches multiline rounded-xl without bleeding into LayerCard child
				const radiusRes = runShell(`rg ${PRIMITIVE_RADIUS_SCAN_ARGS} app`, tmp);
				expect(radiusRes.status).toBe(0);
				expect(radiusRes.stdout).toContain("rounded-xl");
				expect(radiusRes.stdout).not.toContain("rounded-basalt-sm");

				// CARD_OVERRIDE_SCAN_ARGS: catches multiline LayerCard override without bleeding into child div
				const cardRes = runShell(`rg ${CARD_OVERRIDE_SCAN_ARGS} app`, tmp);
				expect(cardRes.status).toBe(0);
				expect(cardRes.stdout).toContain('className="border shadow-md"');
				expect(cardRes.stdout).not.toContain("bg-basalt-well");

				// CONTROL_BORDER_OVERRIDE_SCAN_ARGS: catches border-basalt-border on interactive controls without flagging structural dividers
				const borderRes = runShell(`rg ${CONTROL_BORDER_OVERRIDE_SCAN_ARGS} app`, tmp);
				expect(borderRes.status).toBe(0);
				expect(borderRes.stdout).toContain('className="border-basalt-border"');
				expect(borderRes.stdout).not.toContain("okDivider");

				// Zone 6 mobile scans: viewport units, ContentIsland overflow, fixed bottom, hand-rolled left drawer, responsive grid
				const vhRes = runShell(`rg ${MOBILE_VIEWPORT_UNIT_SCAN_ARGS} app`, tmp);
				expect(vhRes.status).toBe(0);
				expect(vhRes.stdout).toContain("badViewport");
				expect(vhRes.stdout).not.toContain("okViewport");

				const islandRes = runShell(`rg ${MOBILE_ISLAND_OVERFLOW_SCAN_ARGS} app`, tmp);
				expect(islandRes.status).toBe(0);
				expect(islandRes.stdout).toContain("badIslandOverflow");
				expect(islandRes.stdout).not.toContain("okIslandOverflow");

				const fixedRes = runShell(`rg ${MOBILE_FIXED_BOTTOM_SCAN_ARGS} app`, tmp);
				expect(fixedRes.status).toBe(0);
				expect(fixedRes.stdout).toContain("badFixedBottom");
				expect(fixedRes.stdout).not.toContain("okFixedBottom");

				const drawerRes = runShell(`rg ${MOBILE_HANDROLLED_DRAWER_SCAN_ARGS} app`, tmp);
				expect(drawerRes.status).toBe(0);
				expect(drawerRes.stdout).toContain("badLeftSheet");

				const gridRes = runShell(`rg ${RESPONSIVE_GRID_SCAN_ARGS} app`, tmp);
				expect(gridRes.status).toBe(0);
				expect(gridRes.stdout).toContain("responsiveGrid");

				// Zone auditScript under strict `bash -e`: early no-match (rc=1) must NOT abort before later hits
				const noMatchThenHitDir = path.join(tmp, "strict-bash");
				mkdirSync(path.join(noMatchThenHitDir, "app"), { recursive: true });
				writeFileSync(
					path.join(noMatchThenHitDir, "app/Card.tsx"),
					'<Button className="rounded-basalt-lg">Ok</Button>\n',
				);
				const cornersZone = DESIGN_CONTRACT_ZONES[0];
				const strictRes = spawnSync("bash", ["-e", "-c", cornersZone.auditScript], {
					cwd: noMatchThenHitDir,
					encoding: "utf8",
				});
				expect(strictRes.status).toBe(0);
				expect(strictRes.stdout).toContain("=== Raw Tailwind & arbitrary radii ===");
				expect(strictRes.stdout).toContain("=== Radius overrides on Basalt primitives ===");
				expect(strictRes.stdout).toContain("rounded-basalt-lg");

				// Early scan error (rc=2) under `bash -e` must still run subsequent scans and exit 2 at the end
				const strictErrorScript = cornersZone.auditScript.replace(
					'scan "Raw Tailwind & arbitrary radii"',
					'scan "Simulated invalid flag" --invalid-rg-flag-xyz\nscan "Raw Tailwind & arbitrary radii"',
				);
				const strictErrRes = spawnSync("bash", ["-e", "-c", strictErrorScript], {
					cwd: noMatchThenHitDir,
					encoding: "utf8",
				});
				expect(strictErrRes.status).toBe(2);
				expect(strictErrRes.stderr).toContain("SCAN_ERROR (2): Simulated invalid flag");
				expect(strictErrRes.stdout).toContain("=== Radius overrides on Basalt primitives ===");
				expect(strictErrRes.stdout).toContain("rounded-basalt-lg");

				// Missing roots fails loudly with exit code 2
				const emptyDir = path.join(tmp, "empty");
				mkdirSync(emptyDir, { recursive: true });
				const emptyRes = runShell(cornersZone.auditScript, emptyDir);
				expect(emptyRes.status).toBe(2);
				expect(emptyRes.stderr).toContain("No source roots found");
			} finally {
				rmSync(tmp, { recursive: true, force: true });
			}
		},
	);
});
