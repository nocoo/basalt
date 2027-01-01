import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppHeader } from "./app-header";
import { AppMain, AppShell, AppSkipLink } from "./app-shell";
import { LoadingScreen } from "./loading-screen";

describe("AppShell", () => {
	it("renders skip link, header, and main", () => {
		render(
			<AppShell>
				<AppSkipLink>Skip</AppSkipLink>
				<AppHeader
					breadcrumbs={[{ href: "/", label: "Examples" }]}
					title="Dashboard"
					actions={<button type="button">Theme</button>}
				/>
				<AppMain>Body</AppMain>
			</AppShell>,
		);
		expect(screen.getByRole("link", { name: "Skip" })).toHaveAttribute("href", "#main-content");
		expect(screen.getByRole("link", { name: "Skip" })).toHaveClass("basalt-focus");
		expect(screen.getByRole("link", { name: "Examples" })).toHaveAttribute("href", "/");
		expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
		expect(screen.getByRole("main")).toHaveTextContent("Body");
		expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
		expect(screen.getByRole("main")).toHaveClass("min-h-0");
		const shell = screen.getByText("Dashboard").closest("[data-basalt-shell]");
		expect(shell).toHaveAttribute("data-basalt-shell", "responsive");
		expect(shell).toHaveClass("basalt-ui");
		expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
	});

	it.each(["workspace", "responsive", "document"] as const)(
		"declares %s scroll ownership without viewport JS",
		(layout) => {
			render(
				<AppShell layout={layout}>
					<AppMain>Content</AppMain>
				</AppShell>,
			);
			const main = screen.getByRole("main");
			expect(main).toHaveAttribute("data-basalt-main");
			expect(main.parentElement).toHaveAttribute("data-basalt-shell", layout);
			expect(main.parentElement).not.toHaveAttribute("layout");
		},
	);
});

describe("AppHeader", () => {
	it("does not append a separator after a complete breadcrumb trail", () => {
		render(<AppHeader breadcrumbs={[{ href: "/", label: "Home" }, { label: "Notes" }]} />);
		const header = screen.getByRole("banner");
		expect(header.querySelectorAll("svg")).toHaveLength(1);
		expect(screen.getByText("Notes")).toHaveAttribute("aria-current", "page");
	});
	it("keeps compact breadcrumb links outside the touch-action slots", () => {
		render(
			<AppHeader
				density="compact"
				breadcrumbs={[{ href: "/", label: "Home" }]}
				title="Notes"
				leading={<button type="button">Back</button>}
				actions={<button type="button">Options</button>}
			/>,
		);
		expect(
			screen.getByRole("button", { name: "Back" }).closest("[data-basalt-header-leading]"),
		).not.toBeNull();
		expect(
			screen.getByRole("button", { name: "Options" }).closest("[data-basalt-header-actions]"),
		).not.toBeNull();
		expect(
			screen
				.getByRole("link", { name: "Home" })
				.closest("[data-basalt-header-leading], [data-basalt-header-actions]"),
		).toBeNull();
	});
	it("declares mobile sticky by default and supports explicit sticky toggles", () => {
		const { rerender } = render(<AppHeader density="compact" title="Read" />);
		const header = screen.getByRole("banner");
		expect(header).toHaveClass("px-basalt-space-lg", "md:px-basalt-layout-sm");
		expect(header).toHaveAttribute("data-sticky", "mobile");
		expect(header).toHaveAttribute("data-density", "compact");
		expect(header).toHaveClass("min-h-basalt-12");
		expect(header).not.toHaveAttribute("sticky");
		expect(header).not.toHaveAttribute("density");

		rerender(<AppHeader sticky density="compact" title="Read" />);
		expect(screen.getByRole("banner")).toHaveAttribute("data-sticky", "true");

		rerender(<AppHeader sticky={false} density="compact" title="Read" />);
		expect(screen.getByRole("banner")).not.toHaveAttribute("data-sticky");
	});
	it("keeps a named banner with leading and omits breadcrumbs, title, and actions", () => {
		render(
			<AppHeader aria-label="Workspace chrome" leading={<button type="button">Menu</button>} />,
		);
		const banner = screen.getByRole("banner", { name: "Workspace chrome" });
		expect(within(banner).getByRole("button", { name: "Menu" })).toBeInTheDocument();
		expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).toBeNull();
		expect(banner.querySelector("svg")).toBeNull();
		expect(screen.queryByRole("heading")).toBeNull();
		expect(banner.children).toHaveLength(1);
		expect(banner.children[0]).toHaveClass("min-w-0");
		expect(banner.children[0]).toHaveClass("gap-basalt-space-lg");
		expect(banner.children[0]).not.toHaveClass("shrink-0");
		expect(banner.children[0]).not.toHaveClass("gap-basalt-space-sm");
		expect(banner.children[0].contains(screen.getByRole("button", { name: "Menu" }))).toBe(true);
	});

	it("keeps crumb ancestor and title at the same size and weight", () => {
		render(
			<AppHeader
				aria-label="Workspace chrome"
				breadcrumbs={[{ href: "/", label: "Examples" }]}
				title="Dashboard"
			/>,
		);
		const banner = screen.getByRole("banner", { name: "Workspace chrome" });
		expect(banner.className.split(/\s+/)).toContain("min-h-basalt-14");
		const ancestor = screen.getByRole("link", { name: "Examples" });
		const title = screen.getByRole("heading", { level: 1, name: "Dashboard" });
		expect(title.tagName).toBe("H1");
		for (const token of ["text-basalt-base", "font-normal"]) {
			expect(ancestor.className.split(/\s+/)).toContain(token);
			expect(title.className.split(/\s+/)).toContain(token);
		}
		expect(ancestor.className.split(/\s+/)).toContain("text-basalt-muted-foreground");
		expect(title.className.split(/\s+/)).toContain("text-basalt-foreground");
		expect(title.className.split(/\s+/)).not.toContain("font-semibold");
		expect(title.className.split(/\s+/)).not.toContain("text-basalt-xl");
		expect(title.className.split(/\s+/)).not.toContain("md:text-basalt-2xl");
		expect(banner.querySelector("svg")).toBeTruthy();
		expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
	});
});

describe("LoadingScreen", () => {
	it("exposes a status landmark without a giant spinner disc", () => {
		render(<LoadingScreen label="Loading workspace" />);
		const status = screen.getByRole("status", { name: "Loading workspace" });
		expect(status).toBeInTheDocument();
		expect(status.querySelector(".h-72")).toBeNull();
		expect(status.querySelector(".animate-basalt-shimmer")).not.toBeNull();
		expect(status.querySelector("svg")).toBeNull();
	});
});
