import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
	DIALOG_SIZES,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	dialogOverlayClass,
	dialogPanelClass,
} from "./dialog";

describe("Dialog", () => {
	it("opens from a trigger", () => {
		render(
			<Dialog>
				<DialogTrigger>Open</DialogTrigger>
				<DialogContent>
					<DialogTitle>Title</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByText("Open")).toBeInTheDocument();
	});

	it("shows the dialog title after open", () => {
		render(
			<Dialog>
				<DialogTrigger>Open</DialogTrigger>
				<DialogContent>
					<DialogTitle>Title</DialogTitle>
					<DialogDescription>Details</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		fireEvent.click(screen.getByText("Open"));
		expect(screen.getByRole("dialog", { name: "Title" })).toBeInTheDocument();
		expect(screen.getByText("Details")).toHaveClass(
			"text-basalt-base",
			"leading-[var(--basalt-line-relaxed)]",
		);
		expect(screen.getByRole("heading", { name: "Title" })).toHaveClass(
			"min-w-0",
			"wrap-anywhere",
			"text-basalt-xl",
			"font-semibold",
		);
	});

	it("centers the panel and animates open and close", () => {
		const classes = dialogPanelClass({ size: "sm" }).split(" ");
		expect(classes).toContain("top-1/2");
		expect(classes).toContain("-translate-y-1/2");
		expect(classes).toContain(DIALOG_SIZES.sm);
		expect(classes).toContain("data-[state=open]:animate-basalt-dialog-in");
		expect(classes).toContain("data-[state=closed]:animate-basalt-dialog-out");
		expect(classes).toContain("motion-reduce:animate-none");
		expect(classes).toContain("z-50");
		expect(classes).toContain("overflow-y-auto");
		expect(classes).toContain("overscroll-contain");
		expect(classes).toContain(
			"max-h-[calc(100dvh-2rem-var(--basalt-safe-top)-var(--basalt-safe-bottom))]",
		);
		expect(classes).toContain(
			"max-w-[calc(100vw-2rem-var(--basalt-safe-left)-var(--basalt-safe-right))]",
		);
		expect(classes).not.toContain("max-h-[calc(100vh-2rem)]");
		expect(classes).toContain("p-basalt-card");
		expect(classes).toContain("sm:p-basalt-card-lg");
		expect(classes).toContain("shadow-basalt-modal");
		expect(classes).not.toContain("shadow-lg");
		expect(classes).not.toContain("p-basalt-space-lg");
		expect(classes).not.toContain("overflow-hidden");
		expect(classes).not.toContain("top-8");
	});

	it("dims the overlay with a blur-free scrim and fades it with the panel", () => {
		const classes = dialogOverlayClass().split(" ");
		expect(classes).toContain("bg-basalt-scrim");
		expect(classes).not.toContain("backdrop-blur-md");
		expect(classes).not.toContain("bg-basalt-backdrop/40");
		expect(classes).toContain("data-[state=open]:animate-basalt-overlay-in");
		expect(classes).toContain("data-[state=closed]:animate-basalt-overlay-out");
		expect(classes).toContain("data-[state=closed]:pointer-events-none");
		expect(classes).toContain("motion-reduce:animate-none");
		expect(classes).toContain("z-50");
	});

	it("renders each size on the panel", () => {
		render(
			<Dialog defaultOpen>
				<DialogContent size="xl">
					<DialogTitle>Wide</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog").className).toContain(DIALOG_SIZES.xl);
		expect(screen.getByRole("dialog")).toHaveAttribute("data-basalt-floating");
	});

	it("closes from the built-in close button and explicit close controls", () => {
		render(
			<Dialog defaultOpen>
				<DialogContent closeLabel="Dismiss panel">
					<DialogTitle>Stay</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Dismiss panel" }));
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
		cleanup();

		render(
			<Dialog defaultOpen>
				<DialogContent showCloseButton={false}>
					<DialogTitle>Manual</DialogTitle>
					<DialogClose>Dismiss</DialogClose>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog", { name: "Manual" })).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("renders header and footer slots", () => {
		render(
			<Dialog defaultOpen>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit</DialogTitle>
					</DialogHeader>
					<DialogFooter>Save</DialogFooter>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveClass("flex", "flex-col", "gap-basalt-layout");
		expect(screen.getByText("Edit").parentElement).toHaveClass(
			"flex-col",
			"space-y-basalt-space-sm",
			"pe-basalt-card-xl",
		);
		expect(screen.getByRole("button", { name: "Close" })).toHaveClass(
			"sm:top-basalt-card",
			"sm:end-basalt-card",
		);
		expect(screen.getByText("Save").className).not.toContain("mt-basalt-layout");
		expect(screen.getByText("Save").className).toContain("gap-basalt-space-lg");
		expect(screen.getByText("Save").className).not.toContain("mt-basalt-space-lg");
		expect(screen.getByText("Save").className).toContain("sm:justify-end");
	});

	it("blocks pointer dismissal when asked", () => {
		render(
			<Dialog defaultOpen>
				<DialogContent disablePointerDismissal>
					<DialogTitle>Locked</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		const dialog = screen.getByRole("dialog");
		fireEvent.pointerDown(dialog);
		const outside = new MouseEvent("pointerdown", { bubbles: true, cancelable: true });
		dialog.dispatchEvent(outside);
		expect(screen.getByRole("dialog", { name: "Locked" })).toBeInTheDocument();
	});
});
