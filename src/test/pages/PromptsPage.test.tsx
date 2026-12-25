import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderAgentsMd } from "@/lib/site";
import {
	AGENT_PROMPTS,
	CSS_PRUNING_CHECKS,
	DESIGN_CONTRACT_ZONES,
	renderPromptsMd,
	UNIVERSAL_ROUTER_PROMPT,
} from "@/models/agent-prompts";
import PromptsPage from "@/pages/PromptsPage";

describe("PromptsPage", () => {
	const originalClipboard = navigator.clipboard;

	afterEach(() => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: originalClipboard,
		});
	});

	it("renders Do/Don't zones, all prompts, and provides one-click copy feedback", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});

		render(
			<MemoryRouter>
				<PromptsPage />
			</MemoryRouter>,
		);

		expect(screen.getByRole("heading", { level: 1, name: "Agent Prompts" })).toBeInTheDocument();
		expect(screen.getByText("One-click agent prompt")).toBeInTheDocument();

		// Copy universal one-click router prompt
		const copyUniversal = screen.getByRole("button", { name: "Copy universal agent prompt" });
		fireEvent.click(copyUniversal);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(UNIVERSAL_ROUTER_PROMPT);
		});
		expect(copyUniversal).toHaveTextContent("Copied");

		expect(screen.getAllByText("Onboard a Project").length).toBeGreaterThanOrEqual(2);
		expect(screen.getAllByText("Upgrade & Self-Audit").length).toBeGreaterThanOrEqual(2);
		expect(screen.getAllByText("Audit & Strip Overrides").length).toBeGreaterThanOrEqual(2);
		expect(screen.getAllByText("AGENTS.md Rules Snippet").length).toBeGreaterThanOrEqual(2);

		// All 5 Do/Don't design zones render with clear Do and Don't markers
		for (const zone of DESIGN_CONTRACT_ZONES) {
			expect(screen.getByText(zone.title)).toBeInTheDocument();
		}
		expect(screen.getAllByText("Do")).toHaveLength(DESIGN_CONTRACT_ZONES.length);
		expect(screen.getAllByText("Don't")).toHaveLength(DESIGN_CONTRACT_ZONES.length);

		// Copy zone-specific fix prompt
		const cornersZone = DESIGN_CONTRACT_ZONES[0];
		fireEvent.click(
			screen.getByRole("button", { name: `Copy fix prompt for ${cornersZone.title}` }),
		);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(cornersZone.fixPrompt);
		});

		// Copy clean-usage prompt
		const copyCleanUsage = screen.getByRole("button", {
			name: "Copy Audit & Strip Overrides prompt",
		});
		fireEvent.click(copyCleanUsage);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(AGENT_PROMPTS[2].prompt);
		});
		expect(copyCleanUsage).toHaveTextContent("Copied");

		// Copy Onboard prompt
		const copyOnboard = screen.getByRole("button", { name: "Copy Onboard a Project prompt" });
		fireEvent.click(copyOnboard);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(AGENT_PROMPTS[0].prompt);
		});
		expect(copyOnboard).toHaveTextContent("Copied");

		// Copy Upgrade & Self-Audit prompt
		const copyUpgrade = screen.getByRole("button", { name: "Copy Upgrade & Self-Audit prompt" });
		fireEvent.click(copyUpgrade);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(AGENT_PROMPTS[1].prompt);
		});

		// Copy AGENTS.md snippet
		const copyAgents = screen.getByRole("button", { name: "Copy AGENTS.md Rules Snippet prompt" });
		fireEvent.click(copyAgents);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(renderAgentsMd());
		});

		// Copy all prompts (.md)
		fireEvent.click(screen.getByRole("button", { name: "Copy prompts.md" }));
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(renderPromptsMd());
		});

		// Copy individual self-audit rg command
		const firstCheck = CSS_PRUNING_CHECKS[0];
		fireEvent.click(screen.getByRole("button", { name: `Copy command for ${firstCheck.title}` }));
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(firstCheck.command);
		});
	});
});
