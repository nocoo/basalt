import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppSidebar } from "@/components/AppSidebar";
import { APP_VERSION } from "@/lib/version";

function renderSidebar(initialPath: string, collapsed = false) {
	return render(
		<MemoryRouter initialEntries={[initialPath]}>
			<AppSidebar collapsed={collapsed} onToggle={vi.fn()} />
		</MemoryRouter>,
	);
}

describe("AppSidebar", () => {
	it("labels landmarks explicitly, separates Showcases, and renders an honest utility footer", () => {
		renderSidebar("/dashboard");

		const aside = screen.getByRole("complementary", { name: "Catalog sidebar" });
		const nav = within(aside).getByRole("navigation", { name: "Catalog navigation" });
		expect(nav).toBeInTheDocument();

		expect(within(nav).getByText("Templates")).toBeInTheDocument();
		expect(within(nav).getByText("Showcases")).toBeInTheDocument();
		expect(within(nav).getByRole("link", { name: "Analytics overview" })).toHaveAttribute(
			"aria-current",
			"page",
		);

		// Honest utility footer — no fake logged-in user or log-out affordance.
		expect(screen.queryByText(/Zheng Li/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Log out/i)).not.toBeInTheDocument();
		expect(within(aside).getByText(`@nocoo/basalt v${APP_VERSION}`)).toBeInTheDocument();
		expect(within(aside).getByRole("link", { name: "llms.txt" })).toHaveAttribute(
			"href",
			"/llms.txt",
		);
		expect(within(aside).getByRole("link", { name: "Theme studio" })).toHaveAttribute(
			"href",
			"/palette",
		);
		expect(within(aside).getByRole("link", { name: "GitHub" })).toHaveAttribute(
			"href",
			"https://github.com/nocoo/basalt",
		);
	});

	it("expands only the active route group on initial render and scrolls active item into view", () => {
		const scrollIntoView = vi.fn();
		const originalScrollIntoView = Element.prototype.scrollIntoView;
		Element.prototype.scrollIntoView = scrollIntoView;
		try {
			renderSidebar("/ui/button");

			const nav = screen.getByRole("navigation", { name: "Catalog navigation" });
			const actionsToggle = within(nav).getByRole("button", { name: /^Actions/ });
			const overlaysToggle = within(nav).getByRole("button", { name: /^Overlays/ });
			const workspacesToggle = within(nav).getByRole("button", { name: /^Workspaces/ });

			expect(actionsToggle).toHaveAttribute("aria-expanded", "true");
			expect(overlaysToggle).toHaveAttribute("aria-expanded", "false");
			expect(workspacesToggle).toHaveAttribute("aria-expanded", "false");

			expect(within(nav).getByRole("link", { name: "Button" })).toHaveAttribute(
				"aria-current",
				"page",
			);
			expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
		} finally {
			Element.prototype.scrollIntoView = originalScrollIntoView;
		}
	});

	it("defers rendering CommandPalette items until opened and displays icons and category meta", () => {
		const originalScrollIntoView = Element.prototype.scrollIntoView;
		Element.prototype.scrollIntoView = vi.fn();
		try {
			renderSidebar("/dashboard");

			// Closed palette renders zero CommandItem nodes.
			expect(document.querySelectorAll("[cmdk-item]")).toHaveLength(0);

			fireEvent.click(screen.getByRole("button", { name: /Search/ }));

			const dialog = screen.getByRole("dialog");
			const items = dialog.querySelectorAll("[cmdk-item]");
			expect(items.length).toBeGreaterThan(80);

			const dialogItem = dialog.querySelector<HTMLElement>('[data-catalog-slug="dialog"]');
			expect(dialogItem).toBeTruthy();
			expect(dialogItem?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
			expect(dialogItem).toHaveTextContent("Dialog");
			expect(dialogItem).toHaveTextContent("Overlays");

			const searchInput = within(dialog).getByPlaceholderText("Search pages and components...");
			fireEvent.change(searchInput, { target: { value: "keyboard shortcuts" } });
			expect(dialog.querySelector('[data-catalog-slug="kbd"]')).toBeTruthy();
		} finally {
			Element.prototype.scrollIntoView = originalScrollIntoView;
		}
	});
});
