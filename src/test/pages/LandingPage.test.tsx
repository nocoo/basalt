import { type BasaltTheme, ThemeProvider } from "@nocoo/basalt/providers/theme";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	LANDING_HEADING,
	LANDING_INSTALL,
	LANDING_STATS,
	LANDING_STEPS,
	LANDING_TEMPLATES,
} from "@/lib/landing";
import { SITE } from "@/lib/site";
import { APP_VERSION } from "@/lib/version";
import LandingPage from "@/pages/LandingPage";

function renderLanding(defaultTheme: BasaltTheme = "light") {
	return render(
		<ThemeProvider persist={false} defaultTheme={defaultTheme}>
			<MemoryRouter>
				<LandingPage />
			</MemoryRouter>
		</ThemeProvider>,
	);
}

afterEach(() => {
	vi.useRealTimers();
	Reflect.deleteProperty(navigator, "clipboard");
	vi.restoreAllMocks();
	localStorage.clear();
});

describe("LandingPage", () => {
	it("offers the catalog, real templates, and package information with a single heading", () => {
		renderLanding();
		expect(screen.getByRole("heading", { level: 1, name: LANDING_HEADING })).toBeInTheDocument();
		expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
		expect(screen.getByRole("link", { name: "Browse components" })).toHaveAttribute("href", "/ui");
		expect(screen.getByRole("link", { name: "Explore templates" })).toHaveAttribute(
			"href",
			"#templates",
		);
		expect(screen.getByRole("link", { name: "Open dashboard" })).toHaveAttribute(
			"href",
			"/dashboard",
		);
		expect(screen.getByRole("link", { name: "npm" })).toHaveAttribute("href", SITE.npm);
		expect(screen.getByRole("link", { name: "GitHub repository" })).toHaveAttribute(
			"href",
			SITE.github,
		);
		expect(screen.getByRole("link", { name: "Portfolio" })).toHaveAttribute("href", SITE.portfolio);
		expect(document.title).toBe(SITE.homeTitle);
		expect(document.querySelector("footer #landing-version")).toHaveTextContent(`v${APP_VERSION}`);
		expect(document.querySelector("header")).not.toHaveTextContent(`v${APP_VERSION}`);
	});

	it("copies the install command and announces success", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		renderLanding();
		fireEvent.click(screen.getByRole("button", { name: "Copy install command" }));
		await waitFor(() =>
			expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard."),
		);
		expect(writeText).toHaveBeenCalledWith(LANDING_INSTALL);
	});

	it("keeps the command selectable when clipboard permission is denied", async () => {
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
		});
		renderLanding();
		fireEvent.click(screen.getByRole("button", { name: "Copy install command" }));
		await waitFor(() =>
			expect(screen.getByRole("status")).toHaveTextContent("Select the command to copy it."),
		);
		expect(screen.getAllByText(LANDING_INSTALL).length).toBeGreaterThan(0);
	});

	it.each(["light", "dark"] as const)(
		"renders dark only over a %s visitor theme without touching the document theme",
		(theme) => {
			renderLanding(theme);
			const landing = document.querySelector("[data-landing-page]");
			expect(landing).toHaveAttribute("data-mode", "dark");
			expect(landing).toHaveClass("dark");
			expect(document.documentElement.dataset.mode).toBe(theme);
			expect(screen.queryByRole("button", { name: /Toggle theme/ })).toBeNull();
		},
	);

	it("swaps the template preview with the open template", () => {
		renderLanding();
		const frame = () =>
			screen.getByRole("link", { name: /^Open the .* template$/ }) as HTMLAnchorElement;
		expect(frame()).toHaveAttribute("href", LANDING_TEMPLATES[0].href);
		const [, second] = LANDING_TEMPLATES;
		const details = screen.getByText(second.name).closest("details") as HTMLDetailsElement;
		details.open = true;
		fireEvent(details, new Event("toggle"));
		expect(frame()).toHaveAttribute("href", second.href);
		expect(frame()).toHaveAccessibleName(`Open the ${second.name} template`);
		expect(frame().querySelector("img")?.getAttribute("src")).toContain(`${second.image}-dark`);
		details.open = false;
		fireEvent(details, new Event("toggle"));
		expect(frame()).toHaveAttribute("href", second.href);
	});

	it("pins theme-color meta tags to the dark scene while mounted and restores them on unmount", () => {
		const lightMeta = document.createElement("meta");
		lightMeta.setAttribute("name", "theme-color");
		lightMeta.setAttribute("media", "(prefers-color-scheme: light)");
		lightMeta.setAttribute("content", SITE.themeColorLight);
		const darkMeta = document.createElement("meta");
		darkMeta.setAttribute("name", "theme-color");
		darkMeta.setAttribute("media", "(prefers-color-scheme: dark)");
		darkMeta.setAttribute("content", SITE.themeColorDark);
		document.head.append(lightMeta, darkMeta);

		try {
			const { unmount } = renderLanding("light");
			expect(lightMeta).toHaveAttribute("content", "#08090b");
			expect(darkMeta).toHaveAttribute("content", "#08090b");

			unmount();
			expect(lightMeta).toHaveAttribute("content", SITE.themeColorLight);
			expect(darkMeta).toHaveAttribute("content", SITE.themeColorDark);
		} finally {
			lightMeta.remove();
			darkMeta.remove();
		}
	});

	it("creates and cleans up a temporary theme-color meta tag when none exist", () => {
		const existing = Array.from(document.querySelectorAll('meta[name="theme-color"]'));
		for (const node of existing) node.remove();

		const { unmount } = renderLanding();
		const created = document.querySelector('meta[name="theme-color"]');
		expect(created).toHaveAttribute("content", "#08090b");

		unmount();
		expect(document.querySelector('meta[name="theme-color"]')).toBeNull();
	});

	it("throttles tower pointer tilt with requestAnimationFrame and caches layout bounds", () => {
		const frames: FrameRequestCallback[] = [];
		const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
			frames.push(cb);
			return frames.length;
		});
		const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

		renderLanding();
		const artwork = document.querySelector(".landing-brand-artwork") as HTMLDivElement;
		expect(artwork).toHaveAttribute("data-motion", "running");

		const rectSpy = vi.spyOn(artwork, "getBoundingClientRect").mockReturnValue({
			left: 100,
			top: 50,
			width: 200,
			height: 200,
			right: 300,
			bottom: 250,
			x: 100,
			y: 50,
			toJSON: () => ({}),
		} as DOMRect);

		fireEvent.pointerEnter(artwork);
		expect(rectSpy).toHaveBeenCalledTimes(1);

		fireEvent.pointerMove(artwork, { clientX: 250, clientY: 100, pointerType: "mouse" });
		fireEvent.pointerMove(artwork, { clientX: 300, clientY: 150, pointerType: "mouse" });
		expect(rectSpy).toHaveBeenCalledTimes(1);
		expect(rafSpy).toHaveBeenCalledTimes(1);
		expect(artwork).toHaveAttribute("data-tilting");
		expect(artwork.style.getPropertyValue("--tower-yaw")).toBe("");

		frames[0](16);
		expect(artwork.style.getPropertyValue("--tower-yaw")).toBe("8deg");
		expect(artwork.style.getPropertyValue("--tower-pitch")).toBe("0deg");

		// Resize invalidates cached rect on next pointer move
		fireEvent(window, new Event("resize"));
		fireEvent.pointerMove(artwork, { clientX: 200, clientY: 250, pointerType: "mouse" });
		expect(rectSpy).toHaveBeenCalledTimes(2);
		expect(rafSpy).toHaveBeenCalledTimes(2);

		// Pointer leave cancels pending frame and clears tilting state
		fireEvent.pointerLeave(artwork);
		expect(cancelSpy).toHaveBeenCalledWith(2);
		expect(artwork).not.toHaveAttribute("data-tilting");
		expect(artwork.style.getPropertyValue("--tower-yaw")).toBe("");
	});

	it("auto-resets the install copy state after 2 seconds and cleans up on unmount", async () => {
		vi.useFakeTimers();
		const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

		const { unmount } = renderLanding();
		const button = screen.getByRole("button", { name: "Copy install command" });
		await act(async () => {
			fireEvent.click(button);
			await Promise.resolve();
		});
		expect(button).toHaveAccessibleName("Install command copied");
		expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard.");

		act(() => {
			vi.advanceTimersByTime(1999);
		});
		expect(button).toHaveAccessibleName("Install command copied");

		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(button).toHaveAccessibleName("Copy install command");
		expect(screen.getByRole("status")).toHaveTextContent("");

		await act(async () => {
			fireEvent.click(button);
			await Promise.resolve();
		});
		unmount();
		expect(clearTimeoutSpy).toHaveBeenCalled();
	});

	it("copies each 3-step install snippet independently", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		renderLanding();

		for (const [index, step] of LANDING_STEPS.entries()) {
			const button = screen.getByRole("button", {
				name: `Copy step ${index + 1}: ${step.title}`,
			});
			fireEvent.click(button);
			await waitFor(() => expect(button).toHaveAccessibleName(`Step ${index + 1} copied`));
			expect(writeText).toHaveBeenCalledWith(step.code);
		}
	});

	it("shows Agent workspace in templates with eager active image and accurate stats", () => {
		renderLanding();
		expect(LANDING_TEMPLATES.some((t) => t.href === "/templates/agent-workspace")).toBe(true);
		expect(LANDING_STATS.map((s) => s.label)).toEqual(["Components", "Templates"]);

		const statsNav = screen.getByRole("navigation", { name: "Inside the library" });
		expect(statsNav).toHaveTextContent("Components");
		expect(statsNav).toHaveTextContent("Templates");
		expect(statsNav).toHaveTextContent("MIT");

		const frame = screen.getByRole("link", { name: /^Open the .* template$/ });
		expect(frame.querySelector("img")).toHaveAttribute("loading", "eager");

		const agentDetails = screen
			.getByText("Agent workspace")
			.closest("details") as HTMLDetailsElement;
		agentDetails.open = true;
		fireEvent(agentDetails, new Event("toggle"));
		expect(screen.getByRole("link", { name: "Open the Agent workspace template" })).toHaveAttribute(
			"href",
			"/templates/agent-workspace",
		);
	});

	it("uses directional arrows for anchors, internal routes, and external links", () => {
		renderLanding();
		const templatesAnchor = screen.getByRole("link", { name: "Explore templates" });
		expect(templatesAnchor.querySelector(".lucide-arrow-down")).not.toBeNull();

		for (const label of [
			"Open dashboard",
			"Health & activity",
			"Application shell",
			"Sign-in page",
			"Explore our colors",
			"Browse components",
		]) {
			const link = screen.getByRole("link", { name: label });
			expect(link.querySelector(".lucide-arrow-right"), label).not.toBeNull();
			expect(link.querySelector(".lucide-arrow-up-right"), label).toBeNull();
		}

		const upRightIcons = Array.from(document.querySelectorAll(".lucide-arrow-up-right"));
		expect(upRightIcons.length).toBeGreaterThan(0);
		for (const icon of upRightIcons) {
			const anchor = icon.closest("a");
			expect(anchor).toHaveAttribute("target", "_blank");
		}
	});
});
