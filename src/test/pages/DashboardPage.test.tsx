import { toast } from "@nocoo/basalt/components/toast";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BankingDashboardPage from "@/pages/BankingDashboardPage";
import DashboardPage from "@/pages/DashboardPage";
import NetworkOpsDashboardPage from "@/pages/NetworkOpsDashboardPage";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("DashboardPage", () => {
	it("keeps demo data, interactive quick actions, grid min-w-0, and source links coherent", () => {
		const successSpy = vi.spyOn(toast, "success").mockReturnValue("toast-id");
		const { container } = render(<DashboardPage />);
		expect(screen.getByText("Avg. daily care spend")).toBeInTheDocument();
		expect(screen.getAllByText("Nutrition").length).toBeGreaterThan(0);
		expect(screen.getByText("$202,000")).toBeInTheDocument();
		expect(screen.getByText("total for Jan–Dec")).toHaveClass(
			"text-basalt-sm",
			"text-basalt-muted-foreground",
		);
		expect(
			screen.getByRole("group", {
				name: "Monthly care spending from January to December, totaling $202,000",
			}),
		).toBeInTheDocument();
		expect(screen.getByText("$12,450.80")).toBeInTheDocument();
		expect(screen.getByText("$8,200.00")).toBeInTheDocument();
		expect(screen.getByText("$23,100.50")).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "View source" })).toHaveAttribute(
			"href",
			"https://github.com/nocoo/basalt/blob/main/src/pages/DashboardPage.tsx",
		);

		const quickActions = screen
			.getByRole("heading", { name: "Quick Actions" })
			.closest("[data-basalt-surface]");
		expect(quickActions).not.toBeNull();
		const actionButtons = within(quickActions as HTMLElement).getAllByRole("button");
		expect(actionButtons).toHaveLength(4);
		for (const button of actionButtons) {
			expect(button).toBeEnabled();
		}
		fireEvent.click(screen.getByRole("button", { name: "Add Medication" }));
		expect(successSpy).toHaveBeenCalledWith("Medication entry added (demo).");

		const spanTwoWrappers = container.querySelectorAll('[class*="@[56rem]/island:col-span-2"]');
		expect(spanTwoWrappers).toHaveLength(3);
		for (const wrapper of spanTwoWrappers) {
			expect(wrapper).toHaveClass("min-w-0");
		}
		expect(container.querySelectorAll('[data-slot="stat-card"]')).toHaveLength(7);
	});

	it.each([
		[
			"BankingDashboardPage",
			BankingDashboardPage,
			"https://github.com/nocoo/basalt/blob/main/src/pages/BankingDashboardPage.tsx",
		],
		[
			"NetworkOpsDashboardPage",
			NetworkOpsDashboardPage,
			"https://github.com/nocoo/basalt/blob/main/src/pages/NetworkOpsDashboardPage.tsx",
		],
	] as const)("exposes a View source link on %s", (_name, Page, expectedHref) => {
		render(<Page />);
		expect(screen.getByRole("link", { name: "View source" })).toHaveAttribute("href", expectedHref);
	});
});
