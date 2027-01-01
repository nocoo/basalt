import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { wrapInlineControlLabels } from "../utils/inline-content";
import { OVERLAY_MOTION } from "../utils/overlay";
import { useSelectionIndicator } from "../utils/selection-indicator";

function measureTabUnderline(item: HTMLElement): {
	left: number;
	width: number;
	top: number;
	height: number;
} {
	const rawLeft = item.offsetLeft;
	const clampedLeft = Math.max(0, rawLeft);
	const width = rawLeft < 0 ? Math.max(0, item.offsetWidth + rawLeft) : item.offsetWidth;
	return {
		left: clampedLeft,
		width,
		top: item.offsetTop + item.offsetHeight,
		height: 0,
	};
}

export type TabsProps = Omit<
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
	"value" | "defaultValue" | "onValueChange"
> & {
	/**
	 * The controlled selected tab.
	 */
	value?: string;
	/**
	 * The uncontrolled initial tab.
	 */
	defaultValue?: string;
	/**
	 * Called when the selected tab changes.
	 */
	onValueChange?: (value: string) => void;
};
export const Tabs: React.FC<TabsProps> = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Root>,
	TabsProps
>(({ className, ...props }, ref) => (
	<TabsPrimitive.Root ref={ref} className={cn(BASALT_UI_CLASS, className)} {...props} />
));
Tabs.displayName = TabsPrimitive.Root.displayName;

export type TabsListProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
	/**
	 * Show the sliding active underline.
	 * @default true
	 */
	showIndicator?: boolean;
	/**
	 * Pull the leading tab label flush with the start edge of the tab list while preserving
	 * its full inline hit area.
	 * @default "default"
	 */
	edge?: "default" | "flush";
};

export const TabsList = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.List>,
	TabsListProps
>(({ className, children, showIndicator = true, edge = "default", ...props }, ref) => {
	const {
		ref: listRef,
		state,
		motionClassName,
	} = useSelectionIndicator({
		itemSelector: '[role="tab"][data-state="active"]',
		enabled: showIndicator,
		mapGeometry: measureTabUnderline,
		ref,
	});

	return (
		<TabsPrimitive.List
			ref={listRef}
			data-edge={edge === "flush" ? "flush" : undefined}
			className={cn(
				"relative flex flex-wrap items-center gap-basalt-space-sm border-b border-basalt-border",
				edge === "flush" && "[&>[role=tab]:first-child]:-ms-basalt-control-x",
				className,
			)}
			{...props}
		>
			{children}
			{showIndicator ? (
				<span
					aria-hidden="true"
					data-slot="selection-indicator"
					className={cn(
						"pointer-events-none absolute -mt-px h-basalt-0_5 rounded-basalt-full bg-basalt-link",
						motionClassName,
					)}
					style={{
						left: 0,
						transform: `translate(${state.left}px, ${state.top}px)`,
						width: state.visible ? state.width : 0,
						top: 0,
					}}
				/>
			) : null}
		</TabsPrimitive.List>
	);
});
TabsList.displayName = TabsPrimitive.List.displayName;

export type TabsTriggerProps = Omit<
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>,
	"disabled" | "value"
> & {
	/**
	 * The tab value.
	 */
	value: string;
	/**
	 * Disable the tab trigger.
	 * @default false
	 */
	disabled?: boolean;
};

export const TabsTrigger = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Trigger>,
	TabsTriggerProps
>(({ className, children, ...props }, ref) => (
	<TabsPrimitive.Trigger
		ref={ref}
		className={cn(
			"basalt-action inline-flex shrink-0 cursor-pointer items-center justify-center gap-basalt-control-gap whitespace-nowrap font-medium text-basalt-muted-foreground transition-colors basalt-motion hover:text-basalt-foreground data-[state=active]:text-basalt-selected-foreground disabled:pointer-events-none disabled:opacity-50",
			OVERLAY_MOTION,
			className,
		)}
		{...props}
	>
		{wrapInlineControlLabels(children)}
	</TabsPrimitive.Trigger>
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export type TabsContentProps = Omit<
	React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>,
	"value"
> & {
	/**
	 * The tab value this panel belongs to.
	 */
	value: string;
};

export const TabsContent = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.Content>,
	TabsContentProps
>(({ className, ...props }, ref) => (
	<TabsPrimitive.Content
		ref={ref}
		className={cn(
			"basalt-focus basalt-focus-inset mt-basalt-layout text-basalt-base text-basalt-foreground data-[state=active]:animate-basalt-tab-in",
			OVERLAY_MOTION,
			className,
		)}
		{...props}
	/>
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
