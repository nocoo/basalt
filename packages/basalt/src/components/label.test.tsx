import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Label } from "./label";
import { TooltipProvider } from "./tooltip";

describe("Label", () => {
	it("renders directly without a wrapper when tooltip is absent and associates via htmlFor", () => {
		const ref = createRef<HTMLLabelElement>();
		const { container } = render(
			<>
				<Label ref={ref} htmlFor="email">
					Email
				</Label>
				<input id="email" />
			</>,
		);
		expect(container.firstElementChild?.tagName).toBe("LABEL");
		expect(ref.current).toBe(container.firstElementChild);
		expect(screen.getByLabelText("Email")).toBeInTheDocument();
	});

	it("omits the optional marker by default", () => {
		render(<Label>Default Label</Label>);
		expect(screen.getByText("Default Label")).toBeInTheDocument();
		expect(screen.queryByText("(optional)")).not.toBeInTheDocument();
	});

	it("shows an optional marker", () => {
		render(<Label showOptional>Optional Field</Label>);
		expect(screen.getByText("Optional Field")).toBeInTheDocument();
		expect(screen.getByText("(optional)")).toBeInTheDocument();
	});

	it("renders tooltip trigger as a focusable sibling outside label and supports click toggle", () => {
		const ref = createRef<HTMLLabelElement>();
		render(
			<TooltipProvider>
				<Label ref={ref} htmlFor="api-key" tooltip="More information about this field">
					With Tooltip
				</Label>
				<input id="api-key" />
			</TooltipProvider>,
		);
		const label = screen.getByText("With Tooltip");
		expect(label.tagName).toBe("LABEL");
		expect(ref.current).toBe(label);
		const trigger = screen.getByRole("button", { name: "More information" });
		expect(label).not.toContainElement(trigger);
		expect(trigger).toHaveClass("basalt-focus", "rounded-basalt-xs", "basalt-touch-target");

		fireEvent.pointerDown(trigger);
		fireEvent.click(trigger);
		expect(screen.getAllByText("More information about this field").length).toBeGreaterThan(0);

		fireEvent.pointerDown(trigger);
		fireEvent.click(trigger);
		expect(screen.queryByRole("tooltip")).toBeNull();
	});
});
