import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderAgentsMd } from "@/lib/site";
import {
	AGENT_PROMPTS,
	BARE_CONTROL_REPLACEMENTS,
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

	it("renders Do/Don't zones, exact subpaths, Label-in-Name copy buttons, and one-click copy feedback", async () => {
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

		// Every button with an aria-label must satisfy WCAG 2.5.3 Label-in-Name
		const allButtons = screen.getAllByRole("button");
		for (const button of allButtons) {
			const ariaLabel = button.getAttribute("aria-label");
			const visibleText = button.textContent?.trim();
			if (ariaLabel && visibleText) {
				expect(
					ariaLabel.toLowerCase().includes(visibleText.toLowerCase()),
					`Label-in-Name violation: aria-label="${ariaLabel}" does not contain visible="${visibleText}"`,
				).toBe(true);
			}
		}

		// Copy universal one-click router prompt
		const copyUniversal = screen.getByRole("button", {
			name: "Copy agent prompt — universal auto-triage",
		});
		fireEvent.click(copyUniversal);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(UNIVERSAL_ROUTER_PROMPT);
		});
		expect(copyUniversal).toHaveTextContent("Copied");
		expect(copyUniversal).toHaveAttribute("aria-label", "Copied — universal auto-triage");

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

		// Every canonical subpath in BARE_CONTROL_REPLACEMENTS renders in the replacement table
		for (const row of BARE_CONTROL_REPLACEMENTS) {
			for (const target of row.targets) {
				expect(screen.getAllByText(target.importPath).length).toBeGreaterThanOrEqual(1);
			}
		}

		// Copy zone-specific rg scan and fix prompt
		const cornersZone = DESIGN_CONTRACT_ZONES[0];
		fireEvent.click(screen.getByRole("button", { name: `Copy rg scan — ${cornersZone.title}` }));
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(cornersZone.auditScript);
		});

		fireEvent.click(screen.getByRole("button", { name: `Copy fix prompt — ${cornersZone.title}` }));
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(cornersZone.fixPrompt);
		});

		// Copy clean-usage prompt
		const copyCleanUsage = screen.getByRole("button", {
			name: "Copy prompt — Audit & Strip Overrides",
		});
		fireEvent.click(copyCleanUsage);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(AGENT_PROMPTS[2].prompt);
		});
		expect(copyCleanUsage).toHaveTextContent("Copied");

		// Copy Onboard prompt
		const copyOnboard = screen.getByRole("button", { name: "Copy prompt — Onboard a Project" });
		fireEvent.click(copyOnboard);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(AGENT_PROMPTS[0].prompt);
		});
		expect(copyOnboard).toHaveTextContent("Copied");

		// Copy Upgrade & Self-Audit prompt
		const copyUpgrade = screen.getByRole("button", {
			name: "Copy prompt — Upgrade & Self-Audit",
		});
		fireEvent.click(copyUpgrade);
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(AGENT_PROMPTS[1].prompt);
		});

		// Copy AGENTS.md snippet
		const copyAgents = screen.getByRole("button", {
			name: "Copy prompt — AGENTS.md Rules Snippet",
		});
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
		fireEvent.click(screen.getByRole("button", { name: `Copy command — ${firstCheck.title}` }));
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledWith(firstCheck.command);
		});
	});

	it("reveals selectable manual copy fallback when clipboard access is denied", async () => {
		const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});

		render(
			<MemoryRouter>
				<PromptsPage />
			</MemoryRouter>,
		);

		const cornersZone = DESIGN_CONTRACT_ZONES[0];
		fireEvent.click(screen.getByRole("button", { name: `Copy fix prompt — ${cornersZone.title}` }));

		const fallbackTextarea = await screen.findByRole("textbox", {
			name: `Selectable text — Copy fix prompt — ${cornersZone.title}`,
		});
		expect(fallbackTextarea).toHaveValue(cornersZone.fixPrompt);

		fireEvent.click(
			screen.getByRole("button", {
				name: `Dismiss — Copy fix prompt — ${cornersZone.title} manual copy`,
			}),
		);
		expect(
			screen.queryByRole("textbox", {
				name: `Selectable text — Copy fix prompt — ${cornersZone.title}`,
			}),
		).not.toBeInTheDocument();
	});
});
