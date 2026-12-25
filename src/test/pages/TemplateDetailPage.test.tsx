import { LinkProvider } from "@nocoo/basalt/providers/link";
import { ThemeProvider } from "@nocoo/basalt/providers/theme";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Link as RouterLink, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import TemplateDetailPage from "@/pages/TemplateDetailPage";

const originalInnerWidth = window.innerWidth;

afterEach(() => {
	Object.defineProperty(window, "innerWidth", {
		configurable: true,
		writable: true,
		value: originalInnerWidth,
	});
	vi.restoreAllMocks();
});

function TestLink({
	href,
	className,
	children,
	...props
}: { href: string; className?: string; children?: ReactNode } & Record<string, unknown>) {
	return (
		<RouterLink to={href} className={className} {...props}>
			{children}
		</RouterLink>
	);
}

function renderWorkbench(
	initialPath = "/templates/agent-workspace",
	theme: "light" | "dark" = "light",
) {
	return render(
		<ThemeProvider persist={false} theme={theme}>
			<MemoryRouter initialEntries={[initialPath]}>
				<LinkProvider render={TestLink}>
					<Routes>
						<Route path="/templates/:slug" element={<TemplateDetailPage />} />
					</Routes>
				</LinkProvider>
			</MemoryRouter>
		</ThemeProvider>,
	);
}

describe("TemplateDetailPage", () => {
	it("renders workbench controls, preview chrome, resizes viewport, overrides theme, and copies source", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		const { container } = renderWorkbench("/templates/agent-workspace", "light");

		expect(screen.getByRole("heading", { name: "Agent workspace" })).toBeInTheDocument();
		const frame = screen.getByTitle("Agent workspace live preview") as HTMLIFrameElement;
		expect(frame).toHaveAttribute("src", "/view/agent-workspace?theme=light");
		expect(frame).not.toHaveAttribute("loading", "lazy");
		expect(frame).toHaveClass("opacity-0");
		expect(frame).toHaveAttribute("aria-hidden", "true");
		expect(container.querySelector('[data-slot="preview-chrome"]')).toHaveTextContent(
			"/view/agent-workspace",
		);
		expect(container.querySelector('[data-slot="workbench-preview-bar"]')).not.toBeNull();

		act(() => {
			window.dispatchEvent(
				new MessageEvent("message", {
					origin: window.location.origin,
					data: { type: "basalt-template-ready", slug: "agent-workspace" },
				}),
			);
		});
		expect(frame).toHaveClass("opacity-100");
		expect(frame).not.toHaveAttribute("aria-hidden");
		expect(screen.getByRole("link", { name: "Open fullscreen" })).toHaveAttribute(
			"href",
			"/view/agent-workspace",
		);
		expect(screen.getByRole("link", { name: "View .md" })).toHaveAttribute(
			"href",
			"/templates/agent-workspace.md",
		);

		const post = vi.spyOn(frame.contentWindow as Window, "postMessage");
		fireEvent.load(frame);
		expect(post).toHaveBeenLastCalledWith(
			{ type: "basalt-template-theme", theme: "light" },
			window.location.origin,
		);

		fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
		expect(post).toHaveBeenLastCalledWith(
			{ type: "basalt-template-theme", theme: "dark" },
			window.location.origin,
		);
		expect(document.documentElement.dataset.mode).not.toBe("dark");

		fireEvent.click(screen.getByRole("radio", { name: "Mobile" }));
		expect(frame.closest('[data-template-viewport="mobile"]')).toHaveClass("max-w-[24.375rem]");

		fireEvent.click(screen.getByRole("button", { name: "Reload preview" }));
		const reloadedFrame = screen.getByTitle("Agent workspace live preview");
		expect(reloadedFrame).not.toBe(frame);
		expect(reloadedFrame).toHaveClass("opacity-0");
		expect(reloadedFrame).toHaveAttribute("aria-hidden", "true");

		fireEvent.click(screen.getByRole("radio", { name: "Code" }));
		expect(document.querySelector("iframe")).toBeNull();
		expect(container.querySelector('[data-slot="workbench-preview-bar"]')).toBeNull();
		expect(document.querySelector("[data-basalt-code]")).toHaveTextContent(
			"export default function AgentWorkspaceTemplate",
		);

		fireEvent.click(screen.getByRole("button", { name: "Copy code: AgentWorkspaceTemplate.tsx" }));
		await waitFor(() => expect(writeText).toHaveBeenCalledOnce());
		expect(
			await screen.findByRole("button", { name: "Copied: AgentWorkspaceTemplate.tsx" }),
		).toBeInTheDocument();
		expect(
			screen.getAllByRole("status").some((el) => el.textContent === "Template code copied."),
		).toBe(true);

		const rootSetupCard = screen.getByText("Root setup").closest("[data-basalt-surface]");
		expect(rootSetupCard).not.toBeNull();
		expect(
			within(rootSetupCard as HTMLElement).getByRole("button", { name: "Copy code" }),
		).toBeInTheDocument();

		for (const icon of container.querySelectorAll("svg.lucide")) {
			expect(icon).toHaveAttribute("aria-hidden", "true");
		}
	});

	it("defaults preview viewport to mobile on narrow screens", () => {
		Object.defineProperty(window, "innerWidth", {
			configurable: true,
			writable: true,
			value: 390,
		});
		renderWorkbench("/templates/agent-workspace", "light");
		expect(screen.getByRole("radio", { name: "Mobile" })).toHaveAttribute("aria-checked", "true");
		const frame = screen.getByTitle("Agent workspace live preview");
		expect(frame.closest('[data-template-viewport="mobile"]')).toHaveClass("max-w-[24.375rem]");
	});

	it("supports disambiguated Locate buttons and bidirectional anatomy focus", () => {
		renderWorkbench("/templates/ops-inbox", "light");
		const frame = screen.getByTitle("Ops inbox live preview") as HTMLIFrameElement;
		const post = vi.spyOn(frame.contentWindow as Window, "postMessage");

		const queueLocate = screen.getByRole("button", { name: "Locate Incident queue" });
		fireEvent.click(queueLocate);
		expect(post).toHaveBeenCalledWith(
			{ type: "basalt-template-focus", partId: "ops-queue" },
			window.location.origin,
		);

		const stepLocate = screen.getByRole("button", { name: "Locate Load live incidents" });
		fireEvent.click(stepLocate);
		expect(post).toHaveBeenLastCalledWith(
			{ type: "basalt-template-focus", partId: "ops-queue" },
			window.location.origin,
		);

		act(() => {
			window.dispatchEvent(
				new MessageEvent("message", {
					origin: window.location.origin,
					data: {
						type: "basalt-template-active-part",
						slug: "ops-inbox",
						partId: "ops-runbook",
					},
				}),
			);
		});
		const runbookLocate = screen.getByRole("button", { name: "Locate Runbook & triage actions" });
		expect(runbookLocate).toHaveAttribute("aria-pressed", "true");
		expect(runbookLocate).toHaveTextContent("Focused");
		expect(screen.getByRole("link", { name: "Agent workspace" })).toHaveAttribute(
			"href",
			"/templates/agent-workspace",
		);
		expect(screen.getByRole("link", { name: "Workspace settings" })).toHaveAttribute(
			"href",
			"/templates/workspace-settings",
		);
	});

	it("switches back from code view and dispatches pending focus after iframe loads", () => {
		renderWorkbench("/templates/visitor-login", "light");
		fireEvent.click(screen.getByRole("radio", { name: "Code" }));
		expect(document.querySelector("iframe")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Locate Providers & 2FA form" }));
		const frame = screen.getByTitle("Visitor login live preview") as HTMLIFrameElement;
		const post = vi.spyOn(frame.contentWindow as Window, "postMessage");
		fireEvent.load(frame);
		expect(post).toHaveBeenCalledWith(
			{ type: "basalt-template-focus", partId: "login-form" },
			window.location.origin,
		);
	});

	it("renders a helpful not-found workbench state for unknown template slugs", () => {
		renderWorkbench("/templates/does-not-exist", "light");
		expect(screen.getByRole("heading", { name: "Template not found" })).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Open Agent workspace" })).toHaveAttribute(
			"href",
			"/templates/agent-workspace",
		);
	});
});
