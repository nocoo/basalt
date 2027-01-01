import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { wrapInlineControlLabels } from "../utils/inline-content";
import { FOCUS_RING } from "../utils/overlay";
import { useSelectionIndicator } from "../utils/selection-indicator";

export type ToggleGroupAppearance = "pill" | "surface";

const ToggleGroupContext = React.createContext<{
	mode: "single" | "multiple";
	appearance: ToggleGroupAppearance;
	fullWidth: boolean;
}>({ mode: "single", appearance: "pill", fullWidth: false });

type RadixToggleGroupSingleProps = React.ComponentPropsWithoutRef<
	typeof ToggleGroupPrimitive.Root
> & { type: "single" };
type RadixToggleGroupMultipleProps = React.ComponentPropsWithoutRef<
	typeof ToggleGroupPrimitive.Root
> & { type: "multiple" };
type RadixToggleGroupItemProps = React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item>;

export interface ToggleGroupSingleProps extends Omit<
	RadixToggleGroupSingleProps,
	"type" | "value" | "defaultValue" | "onValueChange" | "disabled" | "rovingFocus" | "orientation"
> {
	/**
	 * Single-selection mode.
	 */
	type: "single";
	/**
	 * Controlled string value in single mode. Root forwards ref to HTMLDivElement.
	 */
	value?: RadixToggleGroupSingleProps["value"];
	/**
	 * Default string value in single mode when initially rendered.
	 * @default ""
	 */
	defaultValue?: RadixToggleGroupSingleProps["defaultValue"];
	/**
	 * Callback invoked when single selected value changes.
	 */
	onValueChange?: RadixToggleGroupSingleProps["onValueChange"];
	/**
	 * Whether all toggle group items are disabled.
	 * @default false
	 */
	disabled?: RadixToggleGroupSingleProps["disabled"];
	/**
	 * Whether keyboard navigation uses roving tabindex.
	 * @default true
	 */
	rovingFocus?: RadixToggleGroupSingleProps["rovingFocus"];
	/**
	 * Constrains keyboard navigation axis; does not alter horizontal CSS layout.
	 */
	orientation?: RadixToggleGroupSingleProps["orientation"];
	/**
	 * Visual presentation of the group track and active indicator.
	 * - `"pill"`: rounded capsule track with solid primary indicator.
	 * - `"surface"`: recessed rounded-rectangle matte track with elevated L2 thumb.
	 * @default "pill"
	 */
	appearance?: ToggleGroupAppearance;
	/**
	 * Stretch the track across its container and distribute items equally.
	 * @default false
	 */
	fullWidth?: boolean;
}

export interface ToggleGroupMultipleProps extends Omit<
	RadixToggleGroupMultipleProps,
	"type" | "value" | "defaultValue" | "onValueChange" | "disabled" | "rovingFocus" | "orientation"
> {
	/**
	 * Multiple-selection mode.
	 */
	type: "multiple";
	/**
	 * Controlled array in multiple mode. Root forwards ref to HTMLDivElement.
	 */
	value?: RadixToggleGroupMultipleProps["value"];
	/**
	 * Default string array in multiple mode when initially rendered.
	 * @default []
	 */
	defaultValue?: RadixToggleGroupMultipleProps["defaultValue"];
	/**
	 * Callback invoked when multiple selected values change.
	 */
	onValueChange?: RadixToggleGroupMultipleProps["onValueChange"];
	/**
	 * Whether all toggle group items are disabled.
	 * @default false
	 */
	disabled?: RadixToggleGroupMultipleProps["disabled"];
	/**
	 * Whether keyboard navigation uses roving tabindex.
	 * @default true
	 */
	rovingFocus?: RadixToggleGroupMultipleProps["rovingFocus"];
	/**
	 * Constrains keyboard navigation axis; does not alter horizontal CSS layout.
	 */
	orientation?: RadixToggleGroupMultipleProps["orientation"];
	/**
	 * Visual presentation of the group track and active indicator.
	 * - `"pill"`: rounded capsule track with solid primary indicator.
	 * - `"surface"`: recessed rounded-rectangle matte track with elevated L2 thumb.
	 * @default "pill"
	 */
	appearance?: ToggleGroupAppearance;
	/**
	 * Stretch the track across its container and distribute items equally.
	 * @default false
	 */
	fullWidth?: boolean;
}

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

export const ToggleGroup = React.forwardRef<
	React.ElementRef<typeof ToggleGroupPrimitive.Root>,
	ToggleGroupProps
>(({ className, children, appearance = "pill", fullWidth = false, ...props }, ref) => {
	const sliding = props.type === "single";
	const {
		ref: rootRef,
		state,
		motionClassName,
	} = useSelectionIndicator({
		// TooltipTrigger can also own data-state on a composed toggle.
		itemSelector: '[aria-checked="true"]',
		enabled: sliding,
		ref,
	});
	const contextValue = React.useMemo(
		() => ({ mode: props.type, appearance, fullWidth }),
		[props.type, appearance, fullWidth],
	);
	const isSurface = appearance === "surface";

	return (
		<ToggleGroupContext.Provider value={contextValue}>
			<ToggleGroupPrimitive.Root
				ref={rootRef}
				data-appearance={appearance}
				data-full-width={fullWidth ? "true" : undefined}
				className={cn(
					BASALT_UI_CLASS,
					"relative items-center gap-basalt-space-xs p-basalt-space-xs",
					fullWidth ? "grid w-full grid-flow-col auto-cols-fr" : "inline-flex shrink-0",
					isSurface
						? "rounded-basalt-md bg-basalt-well shadow-basalt-well"
						: "rounded-basalt-full bg-basalt-muted ring-1 ring-basalt-border/70",
					className,
				)}
				{...props}
			>
				{sliding ? (
					<span
						aria-hidden="true"
						data-slot="selection-indicator"
						className={cn(
							"pointer-events-none absolute",
							isSurface
								? "rounded-basalt-sm bg-basalt-control shadow-basalt-control"
								: "rounded-basalt-full bg-basalt-primary",
							motionClassName,
						)}
						style={{
							left: 0,
							transform: `translate(${state.left}px, ${state.top}px)`,
							width: state.visible ? state.width : 0,
							top: 0,
							height: state.visible ? state.height : 0,
						}}
					/>
				) : null}
				{children}
			</ToggleGroupPrimitive.Root>
		</ToggleGroupContext.Provider>
	);
});
ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;

export interface ToggleGroupItemProps extends Omit<
	RadixToggleGroupItemProps,
	"value" | "disabled"
> {
	/**
	 * Unique item value within the group. Forwards ref to HTMLButtonElement.
	 */
	value: RadixToggleGroupItemProps["value"];
	/**
	 * Whether this toggle item is disabled.
	 * @default false
	 */
	disabled?: RadixToggleGroupItemProps["disabled"];
}

export const ToggleGroupItem = React.forwardRef<
	React.ElementRef<typeof ToggleGroupPrimitive.Item>,
	ToggleGroupItemProps
>(({ className, children, ...props }, ref) => {
	const { mode, appearance, fullWidth } = React.useContext(ToggleGroupContext);
	const isSurface = appearance === "surface";
	return (
		<ToggleGroupPrimitive.Item
			ref={ref}
			className={cn(
				"relative basalt-action basalt-action-sm inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap font-medium leading-[var(--basalt-line-body)] text-basalt-muted-foreground transition-colors basalt-motion before:absolute before:-inset-basalt-border-width",
				fullWidth && "min-w-0 w-full",
				isSurface ? "rounded-basalt-sm" : "basalt-capsule-segment rounded-basalt-full",
				"hover:text-basalt-foreground",
				FOCUS_RING,
				isSurface
					? "aria-checked:text-basalt-foreground aria-pressed:text-basalt-foreground"
					: "aria-checked:text-basalt-primary-foreground aria-pressed:text-basalt-primary-foreground",
				mode === "multiple" &&
					(isSurface
						? "aria-pressed:bg-basalt-control aria-pressed:shadow-basalt-control"
						: "aria-pressed:bg-basalt-primary"),
				"disabled:pointer-events-none disabled:opacity-50",
				className,
			)}
			{...props}
		>
			{wrapInlineControlLabels(children)}
		</ToggleGroupPrimitive.Item>
	);
});
ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;
