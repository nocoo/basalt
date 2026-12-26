import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
	Radio,
	RadioGroup,
	type RadioGroupProps,
	type RadioLegendProps,
	type RadioProps,
} from "./radio";

function acceptRadioProps(_props: RadioProps) {}
function acceptRadioGroupProps(_props: RadioGroupProps) {}
function acceptRadioLegendProps(_props: RadioLegendProps) {}

describe("Radio", () => {
	it("renders options", () => {
		render(
			<RadioGroup defaultValue="a">
				<Radio value="a" aria-label="Alpha" />
				<Radio value="b" aria-label="Beta" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "Alpha" })).toBeChecked();
		expect(screen.getByRole("radio", { name: "Beta" })).not.toBeChecked();
	});

	it("can disable an option", () => {
		render(
			<RadioGroup>
				<Radio value="a" aria-label="Alpha" disabled />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "Alpha" })).toBeDisabled();
	});

	it("accepts required string value and inherited attributes, and rejects illegal values", () => {
		acceptRadioProps({ value: "a" });
		acceptRadioProps({
			value: "a",
			disabled: true,
			required: true,
			form: "signup",
			asChild: false,
			className: "extra",
			id: "alpha",
			"aria-label": "Alpha",
			"aria-describedby": "hint",
		});
		// @ts-expect-error value is required
		acceptRadioProps({});
		// @ts-expect-error value must be a string
		acceptRadioProps({ value: 1 });
		// @ts-expect-error value must be a string
		acceptRadioProps({ value: {} });
	});

	it("forwards ref, id, data, and className", () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<RadioGroup defaultValue="a">
				<Radio
					ref={ref}
					value="a"
					id="alpha"
					className="extra"
					aria-label="Alpha"
					data-example="yes"
				/>
			</RadioGroup>,
		);
		const item = screen.getByRole("radio", { name: "Alpha" });
		expect(item.tagName).toBe("BUTTON");
		expect(ref.current).toBe(item);
		expect(item).toHaveAttribute("id", "alpha");
		expect(item).toHaveAttribute("data-example", "yes");
		expect(item.className).toContain("extra");
		expect(item.className).toContain("rounded-basalt-full");
		expect(item).not.toHaveAttribute("form");
	});

	it("applies named sizes and keeps the default class", () => {
		render(
			<RadioGroup defaultValue="a">
				<Radio value="a" aria-label="Default size" />
				<Radio value="c" size="md" aria-label="Medium" />
				<Radio value="b" size="sm" aria-label="Small" />
			</RadioGroup>,
		);
		expect(screen.getByRole("radio", { name: "Default size" }).className.split(/\s+/)).toEqual(
			expect.arrayContaining(["h-basalt-check", "w-basalt-check"]),
		);
		expect(screen.getByRole("radio", { name: "Medium" }).className.split(/\s+/)).toEqual(
			expect.arrayContaining(["h-basalt-check", "w-basalt-check"]),
		);
		expect(screen.getByRole("radio", { name: "Small" }).className.split(/\s+/)).toEqual(
			expect.arrayContaining(["h-basalt-check-sm", "w-basalt-check-sm"]),
		);
	});

	it("keeps a controlled group value, legend, and error", () => {
		const onValueChange = vi.fn();
		render(
			<Radio.Group value="a" onValueChange={onValueChange} error="Pick one" aria-describedby="hint">
				<Radio.Legend>Plan</Radio.Legend>
				<Radio.Item value="a" aria-label="Alpha" />
				<Radio.Item value="b" aria-label="Beta" />
			</Radio.Group>,
		);
		expect(screen.getByRole("group", { name: "Plan" }).tagName).toBe("FIELDSET");
		const radiogroup = screen.getByRole("radiogroup", { name: "Plan" });
		const alert = screen.getByRole("alert");
		expect(alert).toHaveTextContent("Pick one");
		expect(radiogroup).toHaveAttribute("aria-invalid", "true");
		expect(radiogroup).toHaveAttribute("aria-describedby", `${alert.id} hint`);
		expect(screen.getByRole("radio", { name: "Alpha" })).toBeChecked();
		fireEvent.click(screen.getByRole("radio", { name: "Beta" }));
		expect(onValueChange).toHaveBeenCalledWith("b");
		expect(screen.getByRole("radio", { name: "Alpha" })).toBeChecked();
	});

	it("accepts group and legend props and rejects illegal values", () => {
		acceptRadioProps({ value: "a", size: "sm" });
		acceptRadioGroupProps({ value: "a", error: "Required", disabled: true });
		acceptRadioLegendProps({ children: "Plan" });
		// @ts-expect-error size must be sm or md
		acceptRadioProps({ value: "a", size: "lg" });
	});

	it("selects options exclusively", () => {
		render(
			<RadioGroup defaultValue="a">
				<Radio value="a" aria-label="Alpha" />
				<Radio value="b" aria-label="Beta" />
			</RadioGroup>,
		);
		const alpha = screen.getByRole("radio", { name: "Alpha" });
		const beta = screen.getByRole("radio", { name: "Beta" });
		expect(alpha).toBeChecked();
		expect(beta).not.toBeChecked();
		fireEvent.click(beta);
		expect(beta).toBeChecked();
		expect(alpha).not.toBeChecked();
	});

	it("wraps labeled Radio.Item with ChoiceItemLabel and uses neutral resting well styling", () => {
		render(
			<Radio.Group defaultValue="a" aria-label="Billing cycle">
				<Radio.Item value="a">Monthly</Radio.Item>
				<Radio.Item value="b">Yearly</Radio.Item>
			</Radio.Group>,
		);
		const monthly = screen.getByRole("radio", { name: "Monthly" });
		const yearly = screen.getByRole("radio", { name: "Yearly" });
		expect(monthly).toHaveClass(
			"border-basalt-track-border",
			"bg-basalt-control",
			"shadow-basalt-well",
		);
		expect(monthly.className).toContain("data-[state=checked]:border-basalt-primary");
		expect(yearly).not.toBeChecked();
		fireEvent.click(screen.getByText("Yearly"));
		expect(yearly).toBeChecked();
	});
});
