import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "./alert-dialog";
import { DIALOG_SIZES } from "./dialog";

describe("AlertDialog", () => {
	it("renders a trigger", () => {
		render(
			<AlertDialog>
				<AlertDialogTrigger>Delete</AlertDialogTrigger>
			</AlertDialog>,
		);
		expect(screen.getByText("Delete")).toBeInTheDocument();
	});

	it("opens a confirmation panel with actions", () => {
		render(
			<AlertDialog>
				<AlertDialogTrigger>Delete</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Account?</AlertDialogTitle>
						<AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction>Delete Account</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>,
		);
		fireEvent.click(screen.getByText("Delete"));
		expect(screen.getByRole("alertdialog", { name: "Delete Account?" })).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Delete Account?" })).toHaveClass(
			"min-w-0",
			"wrap-anywhere",
			"text-basalt-xl",
			"font-semibold",
		);
		expect(screen.getByText("This cannot be undone.")).toHaveClass(
			"text-basalt-base",
			"leading-[var(--basalt-line-relaxed)]",
		);
		expect(screen.getByText("This cannot be undone.").parentElement).toHaveClass(
			"space-y-basalt-space-sm",
		);
		expect(screen.getByRole("alertdialog")).toHaveClass("flex", "flex-col", "gap-basalt-layout");
		expect(screen.getByRole("button", { name: "Cancel" }).parentElement).not.toHaveClass(
			"mt-basalt-layout",
		);
		expect(screen.getByRole("button", { name: "Cancel" }).className).toContain(
			"border-basalt-input",
		);
		expect(screen.getByRole("button", { name: "Delete Account" }).className).toContain(
			"bg-basalt-danger-solid",
		);
	});

	it("applies size classes on the panel", () => {
		render(
			<AlertDialog defaultOpen>
				<AlertDialogContent size="lg">
					<AlertDialogTitle>Wide</AlertDialogTitle>
				</AlertDialogContent>
			</AlertDialog>,
		);
		expect(screen.getByRole("alertdialog").className).toContain(DIALOG_SIZES.lg);
		expect(screen.getByRole("alertdialog")).toHaveAttribute("data-basalt-surface-root");
		expect(screen.getByRole("alertdialog")).toHaveAttribute("data-basalt-floating");
	});

	it("keeps default Cancel and Action styles when composed with asChild", () => {
		render(
			<AlertDialog defaultOpen>
				<AlertDialogContent>
					<AlertDialogCancel asChild>
						<a href="#keep">Keep</a>
					</AlertDialogCancel>
					<AlertDialogAction asChild>
						<a href="#delete">Delete</a>
					</AlertDialogAction>
				</AlertDialogContent>
			</AlertDialog>,
		);
		expect(screen.getByRole("link", { name: "Keep" }).className).toContain("border-basalt-input");
		expect(screen.getByRole("link", { name: "Delete" }).className).toContain(
			"bg-basalt-danger-solid",
		);
	});

	it("supports variant and size overrides on Cancel and Action", () => {
		render(
			<AlertDialog defaultOpen>
				<AlertDialogContent>
					<AlertDialogTitle>Publish</AlertDialogTitle>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm">Later</AlertDialogCancel>
						<AlertDialogAction variant="default" size="sm">
							Publish now
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>,
		);
		expect(screen.getByRole("button", { name: "Later" }).className).toContain("basalt-action-sm");
		const action = screen.getByRole("button", { name: "Publish now" });
		expect(action.className).toContain("bg-basalt-primary");
		expect(action.className).toContain("basalt-action-sm");
	});
});
