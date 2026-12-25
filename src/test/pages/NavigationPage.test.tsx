import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NavigationPage from "@/pages/NavigationPage";

const source = readFileSync("src/pages/NavigationPage.tsx", "utf8");

describe("NavigationPage", () => {
	it("uses TablePager for the with-context range instead of a hand-built string", () => {
		expect(source).toContain("@nocoo/basalt/components/table-pager");
		expect(source).toContain("formatRange");
		expect(source).toContain("Showing");
		expect(source).toContain("results");
		expect(source).not.toContain("41-50");
	});

	it("renders unique breadcrumb and pagination landmarks with decorative icons hidden", () => {
		const { container } = render(<NavigationPage />);
		expect(screen.getByText("41-50")).toBeInTheDocument();
		expect(screen.getByText("200")).toBeInTheDocument();

		for (const label of [
			"Simple breadcrumb",
			"Breadcrumb with icons",
			"Card breadcrumb",
			"Short pagination",
			"Long pagination",
			"Pagination with context",
		]) {
			expect(screen.getByRole("navigation", { name: label })).toBeInTheDocument();
		}

		for (const icon of container.querySelectorAll("svg.lucide")) {
			expect(icon).toHaveAttribute("aria-hidden", "true");
		}
	});
});
