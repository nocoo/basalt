import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "./field";
import { TagColorPicker } from "./tag-color-picker";

describe("TagColorPicker", () => {
	it("names every color and exposes selection independently of color perception", () => {
		const change = vi.fn();
		render(<TagColorPicker label="Color" onValueChange={change} />);
		expect(screen.getAllByRole("radio")).toHaveLength(10);
		expect(screen.getByRole("radiogroup", { name: "Color" })).not.toHaveClass("bg-basalt-muted");
		expect(document.querySelector('[data-slot="selection-indicator"]')).toBeNull();
		expect(screen.getByRole("radio", { name: "Slate" })).toHaveAttribute("aria-checked", "true");
		expect(screen.getByRole("radio", { name: "Slate" })).toHaveClass("basalt-focus");
		fireEvent.click(screen.getByRole("radio", { name: "Blue" }));
		expect(change).toHaveBeenCalledExactlyOnceWith("blue");
		expect(screen.getByRole("radio", { name: "Blue" })).toHaveAttribute("aria-checked", "true");
		fireEvent.click(screen.getByRole("radio", { name: "Blue" }));
		expect(change).toHaveBeenCalledTimes(1);
	});
	it("marks the chosen color with the accent fill instead of a frame", () => {
		render(<TagColorPicker label="Color" colors={["slate", "blue"]} />);
		const slate = screen.getByRole("radio", { name: "Slate" });
		expect(slate).toHaveClass(
			"data-[state=checked]:bg-basalt-primary",
			"data-[state=checked]:text-basalt-primary-foreground",
			"basalt-focus",
		);
		expect(slate).not.toHaveClass("basalt-focus-inset");
		expect(slate.className).not.toMatch(/border-basalt-primary\/40|border-transparent/);
		expect(slate).not.toHaveClass("bg-basalt-control");
		expect(slate.querySelector('span[aria-hidden="true"]')).toHaveClass("rounded-basalt-xs");
	});

	it("carries Field validation onto the radio group", () => {
		render(
			<Field label="Care status" hint="Shown on the plan">
				<TagColorPicker label="Care status" colors={["success", "danger"]} />
			</Field>,
		);
		const group = screen.getByRole("radiogroup", { name: "Care status" });
		const id = group.getAttribute("id");
		expect(id).toBeTruthy();
		expect(document.querySelector(`label[for="${id}"]`)).toHaveTextContent("Care status");
		expect(group).not.toHaveAttribute("aria-invalid");
		expect(group).toHaveAttribute("aria-describedby", `${id}-hint`);
	});

	it("supports a controlled localized subset and disabling selection", () => {
		const change = vi.fn();
		const props = {
			label: "Status",
			colors: ["success", "danger"] as const,
			labels: { success: "Healthy", danger: "Incident" },
			value: "success" as const,
			onValueChange: change,
		};
		const { rerender } = render(<TagColorPicker {...props} />);
		fireEvent.click(screen.getByRole("radio", { name: "Incident" }));
		expect(change).toHaveBeenCalledWith("danger");
		expect(screen.getByRole("radio", { name: "Healthy" })).toHaveAttribute("aria-checked", "true");
		rerender(<TagColorPicker {...props} disabled />);
		expect(screen.getByRole("radio", { name: "Incident" })).toBeDisabled();
		fireEvent.click(screen.getByRole("radio", { name: "Incident" }));
		expect(change).toHaveBeenCalledTimes(1);
	});
	it("can be uncontrolled without an observer", () => {
		render(<TagColorPicker label="Color" defaultValue="rose" />);
		fireEvent.click(screen.getByRole("radio", { name: "Teal" }));
		expect(screen.getByRole("radio", { name: "Teal" })).toHaveAttribute("aria-checked", "true");
	});
});
