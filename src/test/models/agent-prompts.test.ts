import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderPromptsMd as renderSitePromptsMd } from "@/lib/site";
import {
	AGENT_PROMPTS,
	AGENT_TRIAGE_RULES,
	BARE_CONTROL_REPLACEMENTS,
	CSS_PRUNING_CHECKS,
	DESIGN_CONTRACT_ZONES,
	getAgentPrompt,
	getAgentPrompts,
	renderPromptsMd,
	UNIVERSAL_ROUTER_PROMPT,
} from "@/models/agent-prompts";

describe("agent-prompts model", () => {
	it("exposes onboard, upgrade, and clean-usage prompts with 5 Do/Don't design zones", () => {
		expect(AGENT_PROMPTS.map((entry) => entry.id)).toEqual(["onboard", "upgrade", "clean-usage"]);
		expect(DESIGN_CONTRACT_ZONES.map((zone) => zone.id)).toEqual([
			"corners",
			"spacing",
			"cards",
			"surfaces",
			"primitives",
		]);

		const onboard = getAgentPrompt("onboard");
		expect(onboard.prompt).toContain('@import "@nocoo/basalt/styles";');
		expect(onboard.prompt).toContain("LinkProvider");
		expect(onboard.prompt).toContain("ai/registry.json");
		expect(onboard.prompt).toContain("LayerCard.Well");

		const upgrade = getAgentPrompt("upgrade");
		expect(upgrade.prompt).toContain("<select>");
		expect(upgrade.prompt).toContain("text-basalt-danger-solid");
		expect(upgrade.prompt).toContain("LayerCard.Empty");
		expect(upgrade.prompt).toContain("!important");
		for (const check of CSS_PRUNING_CHECKS) {
			expect(upgrade.prompt).toContain(check.command);
		}
		for (const row of BARE_CONTROL_REPLACEMENTS) {
			expect(upgrade.prompt).toContain(row.importPath);
		}

		const cleanUsage = getAgentPrompt("clean-usage");
		for (const zone of DESIGN_CONTRACT_ZONES) {
			expect(cleanUsage.prompt).toContain(zone.title);
			expect(cleanUsage.prompt).toContain(zone.auditCommand);
			expect(zone.fixPrompt.length).toBeGreaterThan(80);
		}
	});

	it("throws for an unknown prompt id", () => {
		// @ts-expect-error testing invalid runtime id
		expect(() => getAgentPrompt("unknown")).toThrow(/Unknown agent prompt id/);
	});

	it("keeps prompts.md, packages/basalt/ai/PROMPTS.md, and getAgentPrompts byte-identical", () => {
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
		for (const rule of AGENT_TRIAGE_RULES) {
			expect(UNIVERSAL_ROUTER_PROMPT).toContain(`Case ${rule.caseId}`);
			expect(rendered).toContain(`<!-- prompt:${rule.promptId}:start -->`);
		}

		for (const entry of getAgentPrompts()) {
			expect(rendered).toContain(
				`<!-- prompt:${entry.id}:start -->\n${entry.prompt}\n<!-- prompt:${entry.id}:end -->`,
			);
		}
	});
});
