import { LinkProvider } from "@nocoo/basalt/providers/link";
import { ThemeProvider } from "@nocoo/basalt/providers/theme";
import { TooltipProvider } from "@nocoo/basalt/components/tooltip";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DashboardLayout } from "@/components/DashboardLayout";
import { SitePaletteProvider } from "@/components/SitePaletteProvider";

function stubViewport(mobile: boolean) {
	Object.defineProperty(window, "innerWidth", {
		configurable: true,
		writable: true,
		value: mobile ? 390 : 1280,
	});
	Object.defineProperty(window, "matchMedia", {
		configurable: true,
		writable: true,
		value: (query: string) => ({
			matches: mobile && query.includes("max-width"),
			media: query,
			onchange: null,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn(),
		}),
	});
}

function renderLayout(initialPath = "/dashboard") {
	return render(
		<MemoryRouter initialEntries={[initialPath]}>
			<ThemeProvider persist={false} applyToDocument={false}>
				<SitePaletteProvider>
					<LinkProvider>
						<TooltipProvider>
							<Routes>
								<Route element={<DashboardLayout />}>
									<Route path="*" element={<div>Page content</div>} />
								</Route>
							</Routes>
						</TooltipProvider>
					</LinkProvider>
				</SitePaletteProvider>
			</ThemeProvider>
		</MemoryRouter>,
	);
}

afterEach(() => {
	stubViewport(false);
	document.body.style.overflow = "";
});

describe("DashboardLayout", () => {
	it("uses responsive AppShell layout without mutating document.body overflow", () => {
		stubViewport(true);
		renderLayout("/dashboard");

		const shell = document.querySelector("[data-dashboard-shell]");
		expect(shell).toHaveAttribute("data-basalt-shell", "responsive");
		expect(shell).not.toHaveClass("h-dvh");

		const menuButton = screen.getByRole("button", { name: "Open navigation menu" });
		expect(menuButton).toHaveAttribute("aria-expanded", "false");
		const controlsId = menuButton.getAttribute("aria-controls");
		expect(controlsId).toBeTruthy();

		fireEvent.click(menuButton);

		expect(menuButton).toHaveAttribute("aria-expanded", "true");
		expect(document.body.style.overflow).toBe("");

		const drawer = screen.getByRole("dialog", { name: "Navigation menu" });
		expect(drawer).toHaveAttribute("id", controlsId);
		expect(drawer).toHaveAttribute("data-slot", "sidebar-drawer");
		expect(drawer).toHaveAccessibleDescription(
			"Browse Basalt components, templates, and documentation.",
		);
	});

	it("opens CommandPalette directly from the mobile header search button", () => {
		const originalScrollIntoView = Element.prototype.scrollIntoView;
		Element.prototype.scrollIntoView = vi.fn();
		stubViewport(true);
		try {
			renderLayout("/forms");

			const searchButton = screen.getByRole("button", { name: "Search pages and components" });
			fireEvent.click(searchButton);

			const dialog = screen.getByRole("dialog", { name: "Command Palette" });
			expect(dialog).toBeInTheDocument();
			expect(dialog.querySelector('[data-catalog-slug="button"]')).toBeTruthy();
		} finally {
			Element.prototype.scrollIntoView = originalScrollIntoView;
		}
	});
});
