import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Fab } from "./fab";

describe("Fab", () => {
	it("renders a labeled launcher with display-sized icon scaling", () => {
		render(<Fab aria-label="Open assistant">AI</Fab>);
		const button = screen.getByRole("button", { name: "Open assistant" });
		expect(button).toBeInTheDocument();
		expect(button).toHaveClass(
			"fixed",
			"right-[calc(var(--basalt-space-4)+var(--basalt-safe-right))]",
			"bottom-[calc(var(--basalt-space-4)+var(--basalt-safe-bottom))]",
			"[&_svg]:size-basalt-icon-display",
			"motion-reduce:hover:scale-100",
			"motion-reduce:active:scale-100",
		);
	});

	it("pins to a containing frame when placement is absolute", () => {
		render(
			<Fab placement="absolute" aria-label="Open assistant">
				AI
			</Fab>,
		);
		expect(screen.getByRole("button", { name: "Open assistant" })).toHaveClass(
			"absolute",
			"right-basalt-4",
			"bottom-basalt-4",
		);
	});

	it("hides and ignores clicks while open", () => {
		const onClick = vi.fn();
		render(
			<Fab open aria-label="Open assistant" onClick={onClick}>
				AI
			</Fab>,
		);
		const button = document.querySelector("button[aria-label='Open assistant']");
		expect(button).toHaveAttribute("aria-expanded", "true");
		expect(button).toHaveAttribute("aria-hidden", "true");
		fireEvent.click(button as HTMLButtonElement);
		expect(onClick).not.toHaveBeenCalled();
	});
});
