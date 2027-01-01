import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkProvider } from "../providers/link";
import { Button, LinkButton } from "./button";

describe("Button", () => {
	it.each(["secondary", "outline", "ghost"] as const)(
		"uses persistent selection styling for neutral %s actions",
		(variant) => {
			render(
				<Button variant={variant} aria-pressed>
					Pin
				</Button>,
			);
			expect(screen.getByRole("button")).toHaveClass("basalt-choice");
			expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
		},
	);
	it.each(["default", "destructive"] as const)(
		"preserves semantic %s fills instead of applying neutral selection",
		(variant) => {
			render(
				<Button variant={variant} aria-pressed>
					Confirm
				</Button>,
			);
			expect(screen.getByRole("button")).not.toHaveClass("basalt-choice");
		},
	);
	it.each(["md", "sm", "icon", "icon-sm", "lg", "tile"] as const)(
		"sizes icons proportionally for %s buttons",
		(size) => {
			render(<Button size={size}>Action</Button>);
			expect(screen.getByRole("button")).toHaveClass(
				size === "lg" || size === "tile" || size === "icon"
					? "[&_svg]:size-basalt-icon-lg"
					: "[&_svg]:size-basalt-icon",
			);
			expect(screen.getByRole("button")).toHaveClass(
				size === "tile" ? "gap-basalt-space-lg" : "gap-basalt-control-gap",
			);
		},
	);

	it("keeps text buttons shrink-0 and single-line by content width", () => {
		render(<Button>Save changes</Button>);
		expect(screen.getByRole("button", { name: "Save changes" })).toHaveClass(
			"shrink-0",
			"whitespace-nowrap",
		);
	});

	it("overlays the loading spinner without widening an iconless button", () => {
		render(<Button loading>Save</Button>);
		const button = screen.getByRole("button", { name: "Save" });
		expect(button).toBeDisabled();
		expect(button).toHaveAttribute("aria-busy", "true");
		const label = button.querySelector('[data-slot="button-label"]');
		const spinner = button.querySelector('[data-slot="button-spinner"]');
		expect(label).toHaveClass("opacity-0");
		expect(spinner).toHaveClass("absolute", "inset-0");
		expect(spinner?.querySelector("svg")).toBeTruthy();
	});

	it("wraps mixed icon + text labels so optical edge selectors target only the icon side", () => {
		render(<Button icon={<svg data-testid="lead-icon" aria-hidden="true" />}>Create</Button>);
		const button = screen.getByRole("button", { name: "Create" });
		expect(button.firstElementChild).toBe(screen.getByTestId("lead-icon"));
		expect(button.lastElementChild).toHaveAttribute("data-slot", "label");
		expect(button.lastElementChild).toHaveTextContent("Create");
	});

	it("marks CJK labels for progressive text-box-trim centering without touching Latin buttons", () => {
		const { rerender } = render(<Button>Confirm</Button>);
		expect(screen.getByRole("button").querySelector('[data-cjk="true"]')).toBeNull();
		rerender(<Button>确认提交</Button>);
		const cjk = screen.getByRole("button", { name: "确认提交" }).querySelector('[data-cjk="true"]');
		expect(cjk).toHaveAttribute("data-slot", "label");
	});

	it("supports edge bleed margins per size for borderless buttons", () => {
		const { rerender } = render(
			<Button variant="ghost" bleed="start">
				Upload
			</Button>,
		);
		expect(screen.getByRole("button", { name: "Upload" })).toHaveClass("-ms-basalt-control-x");
		rerender(
			<Button variant="ghost" size="sm" bleed="end">
				Upload
			</Button>,
		);
		expect(screen.getByRole("button", { name: "Upload" })).toHaveClass("-me-basalt-control-x-sm");
	});

	it("renders icon-sm with the fixed 28px action contract", () => {
		render(<Button size="icon-sm" aria-label="Compact" />);
		expect(screen.getByRole("button", { name: "Compact" })).toHaveClass(
			"basalt-action-icon-sm",
			"shrink-0",
		);
	});

	it("allows an explicit consumer icon size override", () => {
		render(
			<LinkButton href="/" className="[&_svg]:size-5">
				Home
			</LinkButton>,
		);
		expect(screen.getByRole("link")).toHaveClass("[&_svg]:size-5");
		expect(screen.getByRole("link")).not.toHaveClass("[&_svg]:size-basalt-icon");
	});
	it("renders the default action", () => {
		render(<Button>Save</Button>);
		expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
	});

	it("keeps keyboard focus visible on the primary fill", () => {
		render(<Button>Save</Button>);
		const button = screen.getByRole("button", { name: "Save" });
		expect(button).toHaveClass("basalt-focus");
		expect(button).not.toHaveClass("basalt-focus-inset");
	});

	it("renders tactile control variants", () => {
		const { rerender } = render(<Button>Save</Button>);
		expect(screen.getByRole("button", { name: "Save" })).toHaveClass(
			"shadow-basalt-solid",
			"active:scale-[0.975]",
		);
		rerender(<Button variant="destructive">Delete</Button>);
		expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(
			"shadow-basalt-solid",
			"active:scale-[0.975]",
		);
		rerender(<Button variant="secondary">Cancel</Button>);
		expect(screen.getByRole("button", { name: "Cancel" })).toHaveClass(
			"border",
			"border-basalt-input",
			"bg-basalt-control",
			"shadow-basalt-control",
			"active:scale-[0.975]",
		);
		rerender(<Button variant="outline">Cancel</Button>);
		const outline = screen.getByRole("button", { name: "Cancel" });
		expect(outline).toHaveClass(
			"border",
			"border-basalt-input",
			"bg-transparent",
			"active:scale-[0.975]",
		);
		expect(outline).not.toHaveClass("bg-basalt-control", "shadow-basalt-control");
	});

	it("can be disabled", () => {
		render(<Button disabled>Save</Button>);
		expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
	});

	it("supports asChild", () => {
		render(
			<Button asChild>
				<a href="/docs">Docs</a>
			</Button>,
		);
		expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
		expect(screen.getByRole("link", { name: "Docs" })).toHaveClass("basalt-ui");
	});

	it("disables asChild anchor and blocks child handlers when disabled or loading", () => {
		let childClicked = false;
		let parentClicked = false;
		render(
			<Button
				disabled
				asChild
				onClick={() => {
					parentClicked = true;
				}}
			>
				{/* biome-ignore lint/a11y/useValidAnchor: test fixture asserts navigation cancellation on disabled asChild anchor */}
				<a
					href="#activated"
					aria-disabled="false"
					tabIndex={0}
					onClick={() => {
						childClicked = true;
					}}
				>
					Docs
				</a>
			</Button>,
		);
		const link = screen.getByText("Docs");
		expect(link).toHaveAttribute("aria-disabled", "true");
		expect(link).toHaveAttribute("tabindex", "-1");
		link.click();
		expect(childClicked).toBe(false);
		expect(parentClicked).toBe(false);
	});

	it("sets native disabled on asChild button element and blocks child handlers", () => {
		let clicked = false;
		render(
			<Button
				loading
				asChild
				onClick={() => {
					clicked = true;
				}}
			>
				<button
					type="button"
					disabled={false}
					onClick={() => {
						clicked = true;
					}}
				>
					Action
				</button>
			</Button>,
		);
		const btn = screen.getByRole("button", { name: "Action" });
		expect(btn).toBeDisabled();
		expect(btn).toHaveAttribute("aria-disabled", "true");
		expect(btn).toHaveAttribute("aria-busy", "true");
		expect(btn).toHaveAttribute("tabindex", "-1");
		btn.click();
		expect(clicked).toBe(false);
	});

	it("blocks Enter and Space activations but allows Tab navigation when disabled asChild", () => {
		let keyActionFired = false;

		render(
			<Button
				disabled
				asChild
				onKeyDown={() => {
					keyActionFired = true;
				}}
			>
				<a
					href="#forbidden"
					onKeyDown={() => {
						keyActionFired = true;
					}}
				>
					Anchor
				</a>
			</Button>,
		);

		const link = screen.getByText("Anchor");

		// Simulate Enter key
		const enterEvent = new KeyboardEvent("keydown", {
			key: "Enter",
			bubbles: true,
			cancelable: true,
		});
		link.dispatchEvent(enterEvent);
		expect(keyActionFired).toBe(false);
		expect(enterEvent.defaultPrevented).toBe(true);

		// Simulate Space key
		const spaceEvent = new KeyboardEvent("keydown", {
			key: " ",
			bubbles: true,
			cancelable: true,
		});
		link.dispatchEvent(spaceEvent);
		expect(keyActionFired).toBe(false);
		expect(spaceEvent.defaultPrevented).toBe(true);

		// Simulate Tab key: should NOT be defaultPrevented
		const tabEvent = new KeyboardEvent("keydown", {
			key: "Tab",
			bubbles: true,
			cancelable: true,
		});
		link.dispatchEvent(tabEvent);
		expect(keyActionFired).toBe(false);
		expect(tabEvent.defaultPrevented).toBe(false);
	});

	it("exposes an accessible name when icon-only", () => {
		render(<Button size="icon" aria-label="Close" />);
		expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
	});

	it("renders an icon before the label", () => {
		render(
			<Button
				icon={
					<span data-testid="plus" aria-hidden="true">
						+
					</span>
				}
			>
				Add
			</Button>,
		);
		expect(screen.getByTestId("plus")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
	});

	it("disables the control and replaces the icon while loading", () => {
		render(
			<Button loading icon={<span data-testid="plus">+</span>}>
				Save
			</Button>,
		);
		const button = screen.getByRole("button", { name: "Save" });
		expect(button).toBeDisabled();
		expect(button).toHaveAttribute("aria-busy", "true");
		expect(screen.queryByTestId("plus")).not.toBeInTheDocument();
		expect(button.querySelector("svg")).toBeTruthy();
	});
});

describe("LinkButton", () => {
	it("renders a link with button styles", () => {
		render(<LinkButton href="/docs">Docs</LinkButton>);
		const link = screen.getByRole("link", { name: "Docs" });
		expect(link).toHaveAttribute("href", "/docs");
		expect(link.className).toContain("bg-basalt-primary");
	});

	it("renders via LinkProvider when href is defined and falls back to native anchor when omitted", () => {
		function CustomLink({
			href,
			className,
			children,
		}: {
			href: string;
			className?: string;
			children?: React.ReactNode;
		}) {
			return (
				<a data-custom-link="true" href={href} className={className}>
					{children}
				</a>
			);
		}
		render(
			<LinkProvider render={CustomLink}>
				<LinkButton href="/settings">Settings</LinkButton>
				<LinkButton aria-disabled="true">Disabled link</LinkButton>
			</LinkProvider>,
		);
		const custom = screen.getByRole("link", { name: "Settings" });
		expect(custom).toHaveAttribute("data-custom-link", "true");
		expect(custom).toHaveAttribute("href", "/settings");
		expect(custom.className).toContain("bg-basalt-primary");

		const disabled = screen.getByText("Disabled link");
		expect(disabled.tagName).toBe("A");
		expect(disabled).not.toHaveAttribute("data-custom-link");
		expect(disabled).not.toHaveAttribute("href");
		expect(disabled).toHaveAttribute("aria-disabled", "true");
	});
});
