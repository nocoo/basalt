import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
	Switch,
	type SwitchGroupProps,
	type SwitchItemProps,
	type SwitchLegendProps,
	type SwitchProps,
} from "./switch";

function acceptSwitchProps(_props: SwitchProps) {}
function acceptSwitchGroupProps(_props: SwitchGroupProps) {}
function acceptSwitchLegendProps(_props: SwitchLegendProps) {}
function acceptSwitchItemProps(_props: SwitchItemProps) {}

describe("Switch", () => {
	it("renders an enabled switch", () => {
		render(<Switch aria-label="Alerts" />);
		expect(screen.getByRole("switch", { name: "Alerts" })).toBeEnabled();
	});

	it("can be disabled", () => {
		render(<Switch aria-label="Alerts" disabled />);
		expect(screen.getByRole("switch", { name: "Alerts" })).toBeDisabled();
	});

	it("supports a compact size", () => {
		render(<Switch aria-label="Alerts" size="sm" />);
		expect(screen.getByRole("switch", { name: "Alerts" }).className).toContain("h-basalt-4");
	});

	it("uses a bright white thumb", () => {
		render(<Switch aria-label="Alerts" />);
		expect(
			screen.getByRole("switch", { name: "Alerts" }).querySelector("span")?.className,
		).toContain("bg-basalt-on-solid");
	});

	it("accepts checked and size states and inherited attributes, and rejects illegal values", () => {
		acceptSwitchProps({ checked: false });
		acceptSwitchProps({ checked: true });
		acceptSwitchProps({ size: "md" });
		acceptSwitchProps({ size: "sm" });
		acceptSwitchProps({
			checked: true,
			size: "sm",
			defaultChecked: true,
			onCheckedChange: () => undefined,
			disabled: true,
			required: true,
			name: "alerts",
			value: "on",
			form: "signup",
			asChild: false,
			className: "extra",
			"aria-label": "Alerts",
		});
		// @ts-expect-error checked must be a boolean
		acceptSwitchProps({ checked: "indeterminate" });
		// @ts-expect-error checked must be a boolean
		acceptSwitchProps({ checked: 1 });
		// @ts-expect-error size must be md or sm
		acceptSwitchProps({ size: "base" });
		// @ts-expect-error size must be md or sm
		acceptSwitchProps({ size: "lg" });
		// @ts-expect-error size must be md or sm
		acceptSwitchProps({ size: "xl" });
	});

	it("forwards ref, id, data, and className", () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<Switch ref={ref} id="alerts" className="extra" aria-label="Alerts" data-example="yes" />,
		);
		const root = screen.getByRole("switch", { name: "Alerts" });
		expect(root.tagName).toBe("BUTTON");
		expect(ref.current).toBe(root);
		expect(root).toHaveAttribute("id", "alerts");
		expect(root).toHaveAttribute("data-example", "yes");
		expect(root.className).toContain("extra");
		expect(root.className).toContain("h-basalt-4_5");
		expect(root.className).toContain("w-basalt-8");
		expect(root).not.toHaveAttribute("form");
	});

	it("toggles uncontrolled checked state", () => {
		render(<Switch aria-label="Alerts" />);
		const root = screen.getByRole("switch", { name: "Alerts" });
		expect(root).not.toBeChecked();
		fireEvent.click(root);
		expect(root).toBeChecked();
		fireEvent.click(root);
		expect(root).not.toBeChecked();
	});

	it("keeps a controlled checked value and reports the next state", () => {
		const onCheckedChange = vi.fn();
		render(<Switch aria-label="Alerts" checked onCheckedChange={onCheckedChange} />);
		const root = screen.getByRole("switch", { name: "Alerts" });
		expect(root).toBeChecked();
		fireEvent.click(root);
		expect(root).toBeChecked();
		expect(onCheckedChange).toHaveBeenCalledWith(false);
	});

	it("toggles grouped values with legend, error, and controlled updates", () => {
		const onValueChange = vi.fn();
		render(
			<Switch.Group value={["alpha"]} onValueChange={onValueChange} error="Turn on at least two">
				<Switch.Legend>Alerts</Switch.Legend>
				<Switch.Item value="alpha">Alpha</Switch.Item>
				<Switch.Item value="beta">Beta</Switch.Item>
			</Switch.Group>,
		);
		expect(screen.getByRole("group", { name: "Alerts" }).tagName).toBe("FIELDSET");
		expect(screen.getByRole("alert")).toHaveTextContent("Turn on at least two");
		expect(screen.getByRole("switch", { name: "Alpha" })).toBeChecked();
		expect(screen.getByRole("switch", { name: "Beta" })).not.toBeChecked();
		fireEvent.click(screen.getByRole("switch", { name: "Beta" }));
		expect(onValueChange).toHaveBeenCalledWith(["alpha", "beta"]);
		expect(screen.getByRole("switch", { name: "Beta" })).not.toBeChecked();
	});

	it("merges caller described-by with generated group error", () => {
		render(
			<Switch.Group error="Turn on at least two" aria-describedby="hint">
				<Switch.Legend>Alerts</Switch.Legend>
				<Switch.Item value="alpha">Alpha</Switch.Item>
			</Switch.Group>,
		);
		const group = screen.getByRole("group", { name: "Alerts" });
		const alert = screen.getByRole("alert");
		expect(group).toHaveAttribute("aria-invalid", "true");
		expect(group).toHaveAttribute("aria-describedby", `${alert.id} hint`);
	});

	it("restores grouped defaultValue on native form reset", async () => {
		render(
			<form>
				<Switch.Group defaultValue={["a"]}>
					<Switch.Legend>Alerts</Switch.Legend>
					<Switch.Item value="a">Alpha</Switch.Item>
					<Switch.Item value="b">Beta</Switch.Item>
				</Switch.Group>
				<button type="reset">Reset</button>
			</form>,
		);
		const alpha = screen.getByRole("switch", { name: "Alpha" });
		const beta = screen.getByRole("switch", { name: "Beta" });
		expect(alpha).toBeChecked();
		expect(beta).not.toBeChecked();
		fireEvent.click(alpha);
		fireEvent.click(beta);
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		fireEvent.click(screen.getByRole("button", { name: "Reset" }));
		await waitFor(() => {
			expect(alpha).toBeChecked();
			expect(beta).not.toBeChecked();
		});
	});

	it("forwards object and function refs to the group", () => {
		const objectRef = createRef<HTMLFieldSetElement>();
		const functionRef = vi.fn();
		const { rerender } = render(
			<Switch.Group ref={objectRef}>
				<Switch.Legend>Alerts</Switch.Legend>
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		expect(objectRef.current?.tagName).toBe("FIELDSET");
		rerender(
			<Switch.Group ref={functionRef}>
				<Switch.Legend>Alerts</Switch.Legend>
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		expect(functionRef).toHaveBeenCalledWith(expect.any(HTMLFieldSetElement));
	});

	it("keeps caller invalid and described-by when there is no group error", () => {
		render(
			<Switch.Group aria-invalid={true} aria-describedby="hint">
				<Switch.Legend>Alerts</Switch.Legend>
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		const group = screen.getByRole("group", { name: "Alerts" });
		expect(group).toHaveAttribute("aria-invalid", "true");
		expect(group).toHaveAttribute("aria-describedby", "hint");
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
	});

	it("does not restore a controlled group on native form reset", async () => {
		const onValueChange = vi.fn();
		render(
			<form>
				<Switch.Group value={["b"]} onValueChange={onValueChange}>
					<Switch.Legend>Alerts</Switch.Legend>
					<Switch.Item value="a">Alpha</Switch.Item>
					<Switch.Item value="b">Beta</Switch.Item>
				</Switch.Group>
				<button type="reset">Reset</button>
			</form>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Reset" }));
		await new Promise((r) => setTimeout(r, 20));
		expect(screen.getByRole("switch", { name: "Alpha" })).not.toBeChecked();
		expect(screen.getByRole("switch", { name: "Beta" })).toBeChecked();
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it("does not restore when form reset is canceled", async () => {
		const onValueChange = vi.fn();
		render(
			<form
				onReset={(event) => {
					event.preventDefault();
				}}
			>
				<Switch.Group defaultValue={["a"]} onValueChange={onValueChange}>
					<Switch.Legend>Alerts</Switch.Legend>
					<Switch.Item value="a">Alpha</Switch.Item>
					<Switch.Item value="b">Beta</Switch.Item>
				</Switch.Group>
				<button type="reset">Reset</button>
			</form>,
		);
		const alpha = screen.getByRole("switch", { name: "Alpha" });
		const beta = screen.getByRole("switch", { name: "Beta" });
		expect(alpha).toBeChecked();
		expect(beta).not.toBeChecked();
		fireEvent.click(beta);
		fireEvent.click(alpha);
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		const callCount = onValueChange.mock.calls.length;
		fireEvent.click(screen.getByRole("button", { name: "Reset" }));
		await new Promise((r) => setTimeout(r, 20));
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		expect(onValueChange.mock.calls.length).toBe(callCount);
	});

	it("clears grouped values on reset when defaultValue is omitted", async () => {
		render(
			<form>
				<Switch.Group>
					<Switch.Legend>Alerts</Switch.Legend>
					<Switch.Item value="a">Alpha</Switch.Item>
				</Switch.Group>
				<button type="reset">Reset</button>
			</form>,
		);
		fireEvent.click(screen.getByRole("switch", { name: "Alpha" }));
		expect(screen.getByRole("switch", { name: "Alpha" })).toBeChecked();
		fireEvent.click(screen.getByRole("button", { name: "Reset" }));
		await waitFor(() => {
			expect(screen.getByRole("switch", { name: "Alpha" })).not.toBeChecked();
		});
	});

	it("accepts group, legend, and item props and rejects illegal values", () => {
		acceptSwitchGroupProps({ value: ["a"], error: "Required", disabled: true });
		acceptSwitchLegendProps({ children: "Alerts" });
		acceptSwitchItemProps({ value: "a" });
		// @ts-expect-error item value is required
		acceptSwitchItemProps({});
		// @ts-expect-error item cannot take checked
		acceptSwitchItemProps({ value: "a", checked: true });
	});

	it("keeps default and compact root and thumb sizes", () => {
		const { rerender } = render(<Switch aria-label="Alerts" />);
		const root = screen.getByRole("switch", { name: "Alerts" });
		expect(root.className).toContain("h-basalt-4_5");
		expect(root.className).toContain("w-basalt-8");
		expect(root.className).toContain("basalt-switch");
		expect(root.className).toContain("basalt-touch-target");
		expect(root).toHaveAttribute("data-size", "md");
		expect(root.className).toContain("data-[state=unchecked]:bg-basalt-well");
		expect(root.className).toContain("data-[state=unchecked]:shadow-basalt-well");
		expect(root.querySelector("span")?.className).toContain("basalt-switch-thumb");
		expect(root.querySelector("span")?.className).toContain("h-basalt-3_5");
		expect(root.querySelector("span")?.className).toContain("w-basalt-3_5");
		expect(root.querySelector("span")?.className).toContain("shadow-basalt-knob");
		rerender(<Switch aria-label="Alerts" size="sm" />);
		const compact = screen.getByRole("switch", { name: "Alerts" });
		expect(compact).toHaveAttribute("data-size", "sm");
		expect(compact.className).toContain("h-basalt-4");
		expect(compact.className).toContain("w-basalt-7");
		expect(compact.querySelector("span")?.className).toContain("h-basalt-3");
		expect(compact.querySelector("span")?.className).toContain("w-basalt-3");
	});

	it("forwards and cleans up external refs (object, callback, React 19 cleanup) on group", () => {
		// 1. Plain callback ref without cleanup
		const callbackEvents: string[] = [];
		const callbackRef = (node: HTMLFieldSetElement | null) => {
			callbackEvents.push(`call:${node ? node.tagName : "null"}`);
		};
		const { unmount } = render(
			<Switch.Group ref={callbackRef} aria-label="Plain Ref Group">
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		expect(callbackEvents).toEqual(["call:FIELDSET"]);
		unmount();
		expect(callbackEvents).toEqual(["call:FIELDSET", "call:null"]);

		// 2. React 19 callback ref with cleanup function
		let cleanupCalls = 0;
		let attachCalls = 0;
		const cleanupCallbackRef = (node: HTMLFieldSetElement | null) => {
			if (node) {
				attachCalls++;
				return () => {
					cleanupCalls++;
				};
			}
		};
		const { rerender: rerenderCleanup, unmount: unmountCleanup } = render(
			<Switch.Group ref={cleanupCallbackRef} aria-label="Cleanup Ref Group">
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		expect(attachCalls).toBe(1);
		expect(cleanupCalls).toBe(0);

		// Swapping callback ref executes cleanup and does not call with null
		let secondCleanupCalls = 0;
		const secondCleanupCallbackRef = (node: HTMLFieldSetElement | null) => {
			if (node) {
				return () => {
					secondCleanupCalls++;
				};
			}
		};
		rerenderCleanup(
			<Switch.Group ref={secondCleanupCallbackRef} aria-label="Cleanup Ref Group">
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		expect(cleanupCalls).toBe(1);
		expect(secondCleanupCalls).toBe(0);

		unmountCleanup();
		expect(secondCleanupCalls).toBe(1);

		// 3. Object ref clearing on unmount
		const objRef = createRef<HTMLFieldSetElement>();
		const { unmount: unmountObj } = render(
			<Switch.Group ref={objRef} aria-label="Object Ref Group">
				<Switch.Item value="a">Alpha</Switch.Item>
			</Switch.Group>,
		);
		expect(objRef.current?.tagName).toBe("FIELDSET");
		unmountObj();
		expect(objRef.current).toBeNull();
	});

	it("switches form owner via form attribute and resets only matching form", async () => {
		function FormOwnerGroup({ formId }: { formId: string }) {
			return (
				<div>
					<form id="form-a">
						<button type="reset" id="reset-a">
							Reset A
						</button>
					</form>
					<form id="form-b">
						<button type="reset" id="reset-b">
							Reset B
						</button>
					</form>
					<Switch.Group form={formId} defaultValue={["a"]} aria-label="Group Owner">
						<Switch.Item value="a" name="choice" form={formId}>
							Alpha
						</Switch.Item>
						<Switch.Item value="b" name="choice" form={formId}>
							Beta
						</Switch.Item>
					</Switch.Group>
				</div>
			);
		}

		const { rerender } = render(<FormOwnerGroup formId="form-a" />);
		const alpha = screen.getByRole("switch", { name: "Alpha" });
		const beta = screen.getByRole("switch", { name: "Beta" });
		const formA = document.getElementById("form-a") as HTMLFormElement;
		const formB = document.getElementById("form-b") as HTMLFormElement;

		expect(new FormData(formA).getAll("choice")).toEqual(["a"]);
		expect(new FormData(formB).getAll("choice")).toEqual([]);

		fireEvent.click(beta);
		fireEvent.click(alpha);
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		expect(new FormData(formA).getAll("choice")).toEqual(["b"]);

		// Reset form B while bound to A: does nothing
		fireEvent.click(screen.getByRole("button", { name: "Reset B" }));
		await new Promise((r) => setTimeout(r, 20));
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		expect(new FormData(formA).getAll("choice")).toEqual(["b"]);

		// Reset form A: resets to default
		fireEvent.click(screen.getByRole("button", { name: "Reset A" }));
		await waitFor(() => {
			expect(alpha).toBeChecked();
			expect(beta).not.toBeChecked();
		});
		expect(new FormData(formA).getAll("choice")).toEqual(["a"]);

		// Switch form owner to B
		rerender(<FormOwnerGroup formId="form-b" />);
		expect(new FormData(formA).getAll("choice")).toEqual([]);
		expect(new FormData(formB).getAll("choice")).toEqual(["a"]);

		fireEvent.click(beta);
		fireEvent.click(alpha);
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		expect(new FormData(formB).getAll("choice")).toEqual(["b"]);

		// Reset form A while bound to B: does nothing
		fireEvent.click(screen.getByRole("button", { name: "Reset A" }));
		await new Promise((r) => setTimeout(r, 20));
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();
		expect(new FormData(formB).getAll("choice")).toEqual(["b"]);

		// Reset form B: resets to default
		fireEvent.click(screen.getByRole("button", { name: "Reset B" }));
		await waitFor(() => {
			expect(alpha).toBeChecked();
			expect(beta).not.toBeChecked();
		});
		expect(new FormData(formB).getAll("choice")).toEqual(["a"]);
	});

	it("cancels pending reset timer when form owner changes immediately after reset event", async () => {
		function FormOwnerSwitchGroup({ formId }: { formId: string }) {
			return (
				<div>
					<form id="form-a">
						<button type="reset" id="reset-a">
							Reset A
						</button>
					</form>
					<form id="form-b">
						<button type="reset" id="reset-b">
							Reset B
						</button>
					</form>
					<Switch.Group form={formId} defaultValue={["a"]} aria-label="Switch Group Owner">
						<Switch.Item value="a" name="choice" form={formId}>
							Alpha
						</Switch.Item>
						<Switch.Item value="b" name="choice" form={formId}>
							Beta
						</Switch.Item>
					</Switch.Group>
				</div>
			);
		}

		const { rerender } = render(<FormOwnerSwitchGroup formId="form-a" />);
		const alpha = screen.getByRole("switch", { name: "Alpha" });
		const beta = screen.getByRole("switch", { name: "Beta" });

		fireEvent.click(beta);
		fireEvent.click(alpha);
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();

		// Fire reset on Form A, but immediately switch form owner to form-b in the same tick
		fireEvent.click(screen.getByRole("button", { name: "Reset A" }));
		rerender(<FormOwnerSwitchGroup formId="form-b" />);

		await new Promise((r) => setTimeout(r, 20));
		// Disposed cancelled timer on old owner A, value stays "b"
		expect(alpha).not.toBeChecked();
		expect(beta).toBeChecked();

		// Now resetting form-b resets the group
		fireEvent.click(screen.getByRole("button", { name: "Reset B" }));
		await waitFor(() => {
			expect(alpha).toBeChecked();
			expect(beta).not.toBeChecked();
		});
	});
});
