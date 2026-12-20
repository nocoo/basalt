import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuShortcut,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "./context-menu";

describe("ContextMenu", () => {
	it("renders a trigger", () => {
		render(
			<ContextMenu>
				<ContextMenuTrigger>Right click</ContextMenuTrigger>
			</ContextMenu>,
		);
		expect(screen.getByText("Right click")).toBeInTheDocument();
	});

	it("opens stylized ContextMenuContent with groups, checkables, submenus, shortcuts, and destructive items", () => {
		const onCheckedChange = vi.fn();
		const onValueChange = vi.fn();
		render(
			<ContextMenu>
				<ContextMenuTrigger>Surface</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuLabel inset>Selection</ContextMenuLabel>
					<ContextMenuGroup>
						<ContextMenuItem>
							Inspect <ContextMenuShortcut>⌘I</ContextMenuShortcut>
						</ContextMenuItem>
						<ContextMenuCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
							Wrap lines
						</ContextMenuCheckboxItem>
					</ContextMenuGroup>
					<ContextMenuSeparator />
					<ContextMenuRadioGroup value="compact" onValueChange={onValueChange}>
						<ContextMenuRadioItem value="compact">Compact</ContextMenuRadioItem>
						<ContextMenuRadioItem value="relaxed">Relaxed</ContextMenuRadioItem>
					</ContextMenuRadioGroup>
					<ContextMenuSub open>
						<ContextMenuSubTrigger>Export</ContextMenuSubTrigger>
						<ContextMenuSubContent>
							<ContextMenuItem>CSV</ContextMenuItem>
						</ContextMenuSubContent>
					</ContextMenuSub>
					<ContextMenuItem variant="destructive">Remove</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>,
		);

		fireEvent.contextMenu(screen.getByText("Surface"));
		const panel = screen.getByRole("menuitem", { name: "Remove" }).closest('[role="menu"]');
		expect(panel).toHaveAttribute("data-slot", "context-menu-content");
		expect(panel).toHaveClass("basalt-hover-list", "min-w-basalt-56");
		const subPanel = screen.getByRole("menuitem", { name: "CSV" }).closest('[role="menu"]');
		expect(subPanel).toHaveAttribute("data-slot", "context-menu-sub-content");
		expect(subPanel).toHaveClass("min-w-basalt-40");
		expect(screen.getByText("Selection")).toHaveClass(
			"mx-basalt-menu-inset",
			"ps-[calc(var(--basalt-space-menu-x)+var(--basalt-size-icon-sm)+var(--basalt-space-row-gap))]",
		);
		const separator = document.querySelector('[data-slot="context-menu-separator"]');
		expect(separator).toHaveClass("my-basalt-space-sm");
		expect(separator).not.toHaveClass("-mx-basalt-menu-inset");
		const compactRadio = screen.getByRole("menuitemradio", { name: "Compact" });
		expect(compactRadio.querySelector("span.block.size-basalt-1_5")).toBeInTheDocument();
		expect(screen.getByText("⌘I")).toHaveAttribute("data-slot", "context-menu-shortcut");
		expect(screen.getByRole("menuitem", { name: "CSV" })).toBeInTheDocument();
		expect(screen.getByRole("menuitem", { name: "Remove" })).toHaveAttribute(
			"data-variant",
			"destructive",
		);

		fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Wrap lines" }));
		expect(onCheckedChange).toHaveBeenCalledWith(true);

		fireEvent.contextMenu(screen.getByText("Surface"));
		fireEvent.click(screen.getByRole("menuitemradio", { name: "Relaxed" }));
		expect(onValueChange).toHaveBeenCalledWith("relaxed");
	});
});
