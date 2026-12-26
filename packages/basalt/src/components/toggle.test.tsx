import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Toggle } from "./toggle";

describe("Toggle", () => {
	it("renders a toggle button", () => {
		render(<Toggle aria-label="Bold">B</Toggle>);
		expect(screen.getByRole("button", { name: "Bold" })).toBeInTheDocument();
	});

	it("toggles pressed state", () => {
		render(<Toggle aria-label="Bold">B</Toggle>);
		const button = screen.getByRole("button", { name: "Bold" });
		fireEvent.click(button);
		expect(button).toHaveAttribute("data-state", "on");
	});

	it("uses the shared interactive control border for outline variant", () => {
		render(
			<Toggle variant="outline" aria-label="Italic">
				I
			</Toggle>,
		);
		const button = screen.getByRole("button", { name: "Italic" });
		expect(button).toHaveClass("border-basalt-input", "hover:border-basalt-input-hover");
		expect(button).not.toHaveClass("border-basalt-border");
	});
});
