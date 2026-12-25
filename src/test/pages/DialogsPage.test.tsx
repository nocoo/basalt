import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DialogsPage from "@/pages/DialogsPage";

describe("DialogsPage", () => {
	it("teaches dialog chrome with package controls", () => {
		render(<DialogsPage />);
		expect(screen.getByRole("heading", { name: "Dialogs" })).toBeInTheDocument();
		expect(screen.getByText(/Default size is md \(384px\)/)).toBeInTheDocument();
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("opens the standard dialog with title, close, cancel, and confirm", () => {
		render(<DialogsPage />);
		fireEvent.click(screen.getByRole("button", { name: "Open standard" }));
		const dialog = screen.getByRole("dialog");
		expect(dialog).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Rename care team" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
		expect(dialog.querySelector("button:not([class])")).toBeNull();
	});

	it("opens a sized dialog at the documented width", () => {
		render(<DialogsPage />);
		fireEvent.click(screen.getByRole("button", { name: "Medium (384px)" }));
		expect(screen.getByRole("dialog")).toHaveClass("sm:w-basalt-96");
	});

	it("opens a form dialog with Field and Input", () => {
		render(<DialogsPage />);
		fireEvent.click(screen.getByRole("button", { name: "Open form" }));
		expect(screen.getByRole("heading", { name: "Create care team" })).toBeInTheDocument();
		expect(screen.getByLabelText("Care team name")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
	});

	it("opens ConfirmDialog and AlertDialog from package controls", () => {
		render(<DialogsPage />);
		fireEvent.click(screen.getByRole("button", { name: "Open confirm" }));
		expect(screen.getByRole("alertdialog")).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Apply this layout?" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Open alert" }));
		expect(screen.getByRole("alertdialog")).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Delete care team?" })).toBeInTheDocument();
	});

	it("opens money-flow dialogs from small send to wide review", () => {
		render(<DialogsPage />);
		fireEvent.click(screen.getByRole("button", { name: "Open send" }));
		expect(screen.getByRole("dialog").className).toContain("sm:w-basalt-72");
		expect(screen.getByRole("heading", { name: "Send $1,200?" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

		fireEvent.click(screen.getByRole("button", { name: "Open contribution" }));
		expect(screen.getByRole("heading", { name: "Log contribution" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		expect(screen.getByLabelText("Amount")).toBeInTheDocument();
		const contributionDialog = screen.getByRole("dialog");
		expect(contributionDialog).toHaveClass("flex", "flex-col", "gap-basalt-layout");
		const contributionFields = contributionDialog.querySelector("[data-dialog-fields]");
		expect(contributionFields).toHaveClass("space-y-basalt-layout");
		expect(contributionDialog.querySelector(".gap-basalt-space-lg.flex")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Close" }));

		fireEvent.click(screen.getByRole("button", { name: "Open holding" }));
		expect(screen.getByRole("dialog").className).toContain("sm:w-[32rem]");
		expect(screen.getByRole("heading", { name: "Edit treatment fund" })).toBeInTheDocument();
		expect(screen.getByLabelText(/Note/)).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Close" }));

		fireEvent.click(screen.getByRole("button", { name: "Open review" }));
		expect(screen.getByRole("dialog").className).toContain("sm:w-[48rem]");
		expect(screen.getByRole("heading", { name: "Review transfer" })).toBeInTheDocument();
		expect(screen.getByText("Care reserve")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Close" }));

		fireEvent.click(screen.getByRole("button", { name: "Open unit editor" }));
		const unit = screen.getByRole("dialog");
		expect(unit.className).toContain("sm:w-[min(72rem,calc(100vw-2rem))]");
		expect(
			screen.getByRole("heading", { name: "Edit care funding record · U-2044" }),
		).toBeInTheDocument();
		expect(screen.getByText("Basics")).toBeInTheDocument();
		expect(screen.getByText("Product and operations")).toBeInTheDocument();
		expect(screen.getByText("History")).toBeInTheDocument();
		expect(screen.getByLabelText("Code")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		expect(unit.querySelector("[data-dialog-fields] > .grid")).toHaveClass(
			"grid-cols-1",
			"lg:grid-cols-3",
		);
		const historyAmount = screen.getByText("$12,400.00");
		expect(historyAmount).toHaveClass("ms-auto", "tabular-nums");
		expect(historyAmount.parentElement).toHaveClass("flex-wrap");
		expect(historyAmount.parentElement).not.toHaveClass("justify-between");
	});
});
