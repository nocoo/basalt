import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { wrapInlineControlLabels } from "../utils/inline-content";
import { FOCUS_RING } from "../utils/overlay";

const toggleVariants = cva(
	`${BASALT_UI_CLASS} basalt-choice relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-basalt-control-gap whitespace-nowrap font-medium transition-colors basalt-motion before:absolute before:-inset-basalt-border-width hover:bg-basalt-hover ${FOCUS_RING}`,
	{
		variants: {
			variant: {
				default: "bg-basalt-control text-basalt-foreground",
				outline:
					"border border-basalt-input bg-basalt-control shadow-basalt-control hover:border-basalt-input-hover",
			},
			size: {
				md: "basalt-action rounded-basalt-md",
				sm: "basalt-action basalt-action-sm rounded-basalt-sm",
				lg: "basalt-action basalt-action-lg rounded-basalt-md",
			},
		},
		defaultVariants: { variant: "default", size: "md" },
	},
);

type RadixToggleProps = React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>;

export interface ToggleProps
	extends
		Omit<RadixToggleProps, "pressed" | "defaultPressed" | "onPressedChange" | "disabled">,
		Omit<VariantProps<typeof toggleVariants>, "variant" | "size"> {
	/**
	 * Visual style variant.
	 * @default "default"
	 */
	variant?: VariantProps<typeof toggleVariants>["variant"];
	/**
	 * Sizing preset.
	 * @default "md"
	 */
	size?: VariantProps<typeof toggleVariants>["size"];
	/**
	 * Controlled pressed state of the toggle. Forwards ref to HTMLButtonElement.
	 */
	pressed?: RadixToggleProps["pressed"];
	/**
	 * Uncontrolled pressed state when initially rendered.
	 * @default false
	 */
	defaultPressed?: RadixToggleProps["defaultPressed"];
	/**
	 * Callback invoked when pressed state changes.
	 */
	onPressedChange?: RadixToggleProps["onPressedChange"];
	/**
	 * Whether the toggle is disabled from user interaction.
	 * @default false
	 */
	disabled?: RadixToggleProps["disabled"];
}

export const Toggle = React.forwardRef<React.ElementRef<typeof TogglePrimitive.Root>, ToggleProps>(
	({ className, variant, size, children, ...props }, ref) => (
		<TogglePrimitive.Root
			ref={ref}
			className={cn(toggleVariants({ variant, size }), className)}
			{...props}
		>
			{wrapInlineControlLabels(children)}
		</TogglePrimitive.Root>
	),
);
Toggle.displayName = TogglePrimitive.Root.displayName;
