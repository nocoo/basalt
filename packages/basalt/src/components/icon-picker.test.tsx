import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "./field";
import { IconPicker } from "./icon-picker";

const options = [
	{ value: "folder", label: "Folder", icon: <span>F</span> },
	{ value: "book", label: "Book", icon: <span>B</span> },
	{ value: "lock", label: "Vault", icon: <span>L</span>, disabled: true },
];
describe("IconPicker", () => {
	it("searches a supplied icon subset and updates an uncontrolled choice", async () => {
		const change = vi.fn();
		render(<IconPicker label="Icon" options={options} onValueChange={change} />);
		expect(screen.getByRole("button", { name: /^Icon:/ })).toHaveTextContent("Choose icon");
		fireEvent.click(screen.getByRole("button", { name: /^Icon:/ }));
		const search = await screen.findByRole("textbox", { name: "Icon: search" });
		expect(document.querySelector('[data-slot="selection-indicator"]')).toBeNull();
		expect(screen.getByRole("radio", { name: "Folder" })).toHaveTextContent("Folder");
		expect(screen.getByRole("radio", { name: "Folder" })).toHaveClass("basalt-focus");
		expect(screen.getByRole("radiogroup", { name: "Icon" })).toHaveClass(
			"-m-basalt-space-sm",
			"p-basalt-space-sm",
		);
		fireEvent.change(search, { target: { value: "not found" } });
		expect(screen.getByRole("status")).toHaveTextContent("No icons found.");
		expect(screen.queryByRole("radiogroup", { name: "Icon" })).toBeNull();
		fireEvent.change(search, { target: { value: "  BOO  " } });
		expect(screen.getAllByRole("radio")).toHaveLength(1);
		fireEvent.click(screen.getByRole("radio", { name: "Book" }));
		expect(change).toHaveBeenCalledExactlyOnceWith("book");
		await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
		expect(screen.getByRole("button", { name: /^Icon:/ })).toHaveTextContent("Book");
		fireEvent.click(screen.getByRole("button", { name: /^Icon:/ }));
		expect(await screen.findByRole("textbox")).toHaveValue("");
	});
	it("retains controlled values, prevents deselection and disables reserved icons", async () => {
		const change = vi.fn();
		const { rerender } = render(
			<IconPicker label="Icon" options={options} value="folder" onValueChange={change} />,
		);
		fireEvent.click(screen.getByRole("button", { name: /^Icon:/ }));
		await screen.findByRole("radio", { name: "Folder" });
		fireEvent.click(screen.getByRole("radio", { name: "Folder" }));
		expect(change).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("radio", { name: "Vault" }));
		expect(change).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("radio", { name: "Book" }));
		expect(change).toHaveBeenCalledWith("book");
		expect(screen.getByRole("button", { name: /^Icon:/ })).toHaveTextContent("Folder");
		rerender(<IconPicker label="Icon" options={options} value="folder" disabled />);
		expect(screen.getByRole("button")).toBeDisabled();
	});
	it("marks the chosen icon with the accent fill instead of a frame", async () => {
		render(<IconPicker label="Icon" options={options} defaultValue="folder" />);
		fireEvent.click(screen.getByRole("button", { name: /^Icon:/ }));
		const folder = await screen.findByRole("radio", { name: "Folder" });
		expect(folder).toHaveClass(
			"data-[state=on]:bg-basalt-primary",
			"data-[state=on]:text-basalt-primary-foreground",
			"basalt-focus",
		);
		expect(folder).not.toHaveClass("basalt-focus-inset");
		expect(folder.className).not.toMatch(/border-basalt-primary\/40|border-transparent/);
		expect(folder).toHaveAttribute("data-state", "on");
		expect(screen.getByRole("radio", { name: "Book" })).toHaveAttribute("data-state", "off");
	});

	it("composes with Field validation and names its selected value", async () => {
		render(
			<Field label="Folder icon" hint="Shown in the sidebar" error="Choose an icon">
				<IconPicker label="Folder icon" options={options} defaultValue="folder" />
			</Field>,
		);
		const trigger = screen.getByRole("button", { name: "Folder icon: Folder" });
		const id = trigger.getAttribute("id");
		expect(id).toBeTruthy();
		expect(document.querySelector(`label[for="${id}"]`)).toHaveTextContent("Folder icon");
		expect(trigger).toHaveAttribute("aria-invalid", "true");
		expect(trigger).toHaveAttribute("aria-describedby", `${id}-error`);
		fireEvent.click(trigger);
		fireEvent.click(await screen.findByRole("radio", { name: "Book" }));
		const chosen = await screen.findByRole("button", { name: "Folder icon: Book" });
		await waitFor(() => expect(chosen).toHaveFocus());
	});

	it("supports keyboard movement among enabled icons, defaults and an empty collection", async () => {
		const { rerender } = render(
			<IconPicker label="Icon" options={options} defaultValue="folder" />,
		);
		fireEvent.click(screen.getByRole("button", { name: /^Icon:/ }));
		const folder = await screen.findByRole("radio", { name: "Folder" });
		act(() => folder.focus());
		fireEvent.keyDown(folder, { key: "ArrowRight" });
		await waitFor(() => expect(screen.getByRole("radio", { name: "Book" })).toHaveFocus());
		fireEvent.click(screen.getByRole("radio", { name: "Book" }));
		rerender(
			<IconPicker
				label="Icon"
				options={[]}
				emptyLabel="No available icons"
				searchPlaceholder="Find icon"
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: /^Icon:/ }));
		expect(await screen.findByRole("status")).toHaveTextContent("No available icons");
		expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "Find icon");
		expect(screen.queryByRole("radiogroup", { name: "Icon" })).toBeNull();
	});

	it("constrains trigger and horizontal tile icons, label scale, and inline check indicator", async () => {
		render(<IconPicker label="Icon" options={options} defaultValue="folder" />);
		const trigger = screen.getByRole("button", { name: "Icon: Folder" });
		const triggerIconSlot = trigger.querySelector('span[aria-hidden="true"]');
		expect(triggerIconSlot).toHaveClass("size-basalt-icon-lg", "[&>svg]:size-full");
		fireEvent.click(trigger);
		const folder = await screen.findByRole("radio", { name: "Folder" });
		expect(folder).toHaveClass(
			"items-center",
			"min-h-basalt-control",
			"rounded-basalt-sm",
			"px-basalt-space-lg",
		);
		const tileIconSlot = folder.querySelector('span[aria-hidden="true"]');
		expect(tileIconSlot).toHaveClass("size-basalt-icon-lg", "[&>svg]:size-full");
		const tileLabel = folder.querySelector(":scope > span:not([aria-hidden])");
		expect(tileLabel).toHaveClass("text-basalt-md", "font-medium");
		const check = folder.querySelector("svg[aria-hidden='true']");
		expect(check).toHaveClass("size-basalt-icon", "shrink-0");
		expect(check).not.toHaveClass("absolute");
	});
});
