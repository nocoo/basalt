import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumbs } from "./breadcrumbs";

const typeTokens = ["text-basalt-base", "font-normal"] as const;
const emphasisTokens = [
	"font-medium",
	"font-semibold",
	"text-basalt-xl",
	"text-basalt-2xl",
	"md:text-basalt-2xl",
] as const;

function classTokens(className: string) {
	return className.split(/\s+/);
}

function expectHierarchyType(el: Element) {
	expect(classTokens(el.className)).toEqual(expect.arrayContaining([...typeTokens]));
	for (const token of emphasisTokens) {
		expect(classTokens(el.className)).not.toContain(token);
	}
}

describe("Breadcrumbs", () => {
	it("localizes the breadcrumb landmark name", () => {
		render(
			<Breadcrumbs
				aria-label="面包屑导航"
				items={[{ href: "/", label: "首页" }, { label: "保单" }]}
			/>,
		);
		expect(screen.getByRole("navigation", { name: "面包屑导航" })).toBeInTheDocument();
		expect(screen.queryByLabelText("Breadcrumb")).toBeNull();
	});

	it("marks the current crumb", () => {
		render(<Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Settings" }]} />);
		expect(screen.getByLabelText("Breadcrumb")).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
		expect(screen.getByText("Settings")).toHaveAttribute("aria-current", "page");
		expect(screen.queryByText("/")).not.toBeInTheDocument();
	});

	it("keeps linked ancestor, plain ancestor, and current at 14px/400", () => {
		render(
			<Breadcrumbs
				items={[{ href: "/", label: "Home" }, { label: "Section" }, { label: "Settings" }]}
			/>,
		);
		const nav = screen.getByLabelText("Breadcrumb");
		const ancestor = screen.getByRole("link", { name: "Home" });
		const plain = screen.getByText("Section");
		const current = screen.getByText("Settings");
		expectHierarchyType(nav);
		expectHierarchyType(ancestor);
		expectHierarchyType(plain);
		expectHierarchyType(current);
		expect(ancestor).toHaveAttribute("href", "/");
		expect(plain).not.toHaveAttribute("aria-current");
		expect(current).toHaveAttribute("aria-current", "page");
		expect(classTokens(ancestor.className)).toContain("text-basalt-muted-foreground");
		expect(classTokens(plain.className)).toContain("text-basalt-muted-foreground");
		expect(classTokens(current.className)).toContain("text-basalt-foreground");
		expect(classTokens(current.className)).not.toContain("text-basalt-muted-foreground");
		expect(nav).toHaveClass("min-w-0");
		expect(nav).not.toHaveClass("overflow-x-auto");
		const list = nav.querySelector("ol");
		expect(list).toHaveClass(
			"m-0",
			"flex",
			"list-none",
			"items-center",
			"p-0",
			"whitespace-nowrap",
		);
		expect(ancestor).toHaveClass("basalt-touch-target", "min-h-basalt-touch", "sm:min-h-0");
		expect(plain.closest("li")).toHaveClass("hidden", "sm:flex");
		expect(current).toHaveClass("min-w-0", "truncate");
		expect(current.closest("li")).toHaveClass("min-w-0");
		const ellipsis = nav.querySelector('[data-slot="breadcrumb-ellipsis"]');
		expect(ellipsis?.tagName).toBe("LI");
		expect(ellipsis).toHaveAttribute("aria-hidden", "true");
		expect(ellipsis).toHaveClass("sm:hidden");
	});

	it("marks consumer item icons aria-hidden without altering accessible link names", () => {
		render(
			<Breadcrumbs
				items={[
					{ href: "/", label: "Home", icon: <span data-testid="home-icon">*</span> },
					{ label: "Current", icon: <span data-testid="current-icon">#</span> },
				]}
			/>,
		);
		expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
		expect(screen.getByTestId("home-icon").parentElement).toHaveAttribute("aria-hidden", "true");
		expect(screen.getByTestId("current-icon").parentElement).toHaveAttribute("aria-hidden", "true");
		expect(screen.getByText("Current").parentElement).toHaveAttribute("aria-current", "page");
		expect(document.querySelector('[data-slot="breadcrumb-ellipsis"]')).toBeNull();
	});
});
