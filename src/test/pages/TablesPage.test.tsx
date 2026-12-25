import { toast } from "@nocoo/basalt/components/toast";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TablesPage from "@/pages/TablesPage";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("TablesPage", () => {
	it("renders a dense pipeline with tags, owners and meters", () => {
		render(<TablesPage />);
		expect(screen.getByRole("heading", { name: "Tables" })).toBeInTheDocument();
		const pipeline = document.querySelector('[data-table-showcase="pipeline"]');
		expect(pipeline).toBeTruthy();
		const table = within(pipeline as HTMLElement).getByRole("table", { name: "Companies" });
		expect(within(table).getByText("Atlas Health")).toBeInTheDocument();
		expect(within(table).getByText("Sarah Nguyen")).toBeInTheDocument();
		expect(within(table).getAllByText("Enterprise").length).toBeGreaterThan(0);
		expect(within(table).getByText("70%")).toBeInTheDocument();
		expect(table.querySelectorAll("[data-basalt-meter]")).toHaveLength(12);
		expect(
			table.querySelector("[data-basalt-meter][data-variant='bar'][data-size='sm']"),
		).toBeTruthy();
		expect(
			table.querySelector("[data-basalt-meter]")?.querySelector('[data-slot="meter-indicator"]'),
		).toBeTruthy();
		expect(table.querySelectorAll(".basalt-chart")).toHaveLength(12);
		expect(within(pipeline as HTMLElement).getByText("12 companies in view")).toBeInTheDocument();
		expect(screen.getByRole("checkbox", { name: "Select summit" })).toBeChecked();
		for (const action of ["Export", "New company"]) {
			const button = within(pipeline as HTMLElement).getByRole("button", { name: action });
			expect(button).toHaveClass("basalt-action");
			expect(button).not.toHaveClass("basalt-action-sm");
		}
		expect(within(table).queryByRole("img", { name: "Sarah Nguyen" })).toBeNull();
		const avatarInitials = within(table).getByText("SN");
		expect(avatarInitials).toHaveClass("text-basalt-xs");
		expect(avatarInitials.closest('[aria-hidden="true"]')).toHaveClass("size-basalt-6");
	});

	it("wires interactive demo feedback on toolbar actions and footer calculation", () => {
		const successSpy = vi.spyOn(toast, "success").mockReturnValue("toast-id");
		render(<TablesPage />);

		fireEvent.click(screen.getByRole("button", { name: "Export" }));
		expect(successSpy).toHaveBeenCalledWith("Exported 12 companies to CSV (demo).");

		fireEvent.click(screen.getByRole("button", { name: "New company" }));
		expect(successSpy).toHaveBeenCalledWith("New company draft created (demo).");

		const calcButton = screen.getByRole("button", { name: "Add calculation" });
		fireEvent.click(calcButton);
		expect(calcButton).toHaveTextContent(/^Weighted \$/);
		fireEvent.click(calcButton);
		expect(calcButton).toHaveTextContent("Open deals 58");
		fireEvent.click(calcButton);
		expect(calcButton).toHaveTextContent("Add calculation");
	});

	it("recombines the same chrome with deals and forecast bodies", () => {
		render(<TablesPage />);
		fireEvent.mouseDown(screen.getByRole("tab", { name: "Deals" }));
		expect(screen.getByRole("table", { name: "Deals" })).toBeInTheDocument();
		expect(screen.getByText("Atlas Health care network")).toBeInTheDocument();
		expect(screen.getByText("6 deals in view")).toBeInTheDocument();
		fireEvent.mouseDown(screen.getByRole("tab", { name: "Forecast" }));
		expect(screen.getByRole("table", { name: "Forecast" })).toBeInTheDocument();
		expect(screen.getByRole("columnheader", { name: /Companies/ })).toBeInTheDocument();
	});

	it("keeps ledger search and fleet status on separate tables", () => {
		render(<TablesPage />);
		fireEvent.change(screen.getByRole("textbox", { name: "Search invoices" }), {
			target: { value: "Echo" },
		});
		const ledger = document.querySelector('[data-table-showcase="ledger"]');
		expect(within(ledger as HTMLElement).getByText("INV-2044")).toBeInTheDocument();
		expect(within(ledger as HTMLElement).queryByText("INV-2041")).not.toBeInTheDocument();
		expect(screen.getByText("Atlas Health vitals hub")).toBeInTheDocument();
		const fleet = document.querySelector('[data-table-showcase="fleet"]');
		expect(fleet?.querySelectorAll("[data-basalt-meter][data-size='sm']")).toHaveLength(5);
	});

	it("does not paint inner wells with bg-card", () => {
		const { container } = render(<TablesPage />);
		expect(container.innerHTML).not.toContain("bg-card");
	});
});
