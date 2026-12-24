import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { OVERLAY_MOTION } from "../utils/overlay";
import { useSelectionIndicator } from "../utils/selection-indicator";

function measureTabUnderline(item: HTMLElement): {
	left: number;
	width: number;
	top: number;
	height: number;
} {
	return {
		left: item.offsetLeft,
		width: item.offsetWidth,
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
};

export const TabsList = React.forwardRef<
	React.ElementRef<typeof TabsPrimitive.List>,
	TabsListProps
>(({ className, children, showIndicator = true, ...props }, ref) => {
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
			className={cn(
				"relative flex flex-wrap items-center gap-basalt-space-sm border-b border-basalt-border",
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
						"pointer-events-none absolute -mt-px h-basalt-0_5 rounded-basalt-full bg-basalt-primary",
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
>(({ className, ...props }, ref) => (
	<TabsPrimitive.Trigger
		ref={ref}
		className={cn(
			"basalt-action inline-flex cursor-pointer items-center justify-center font-medium text-basalt-muted-foreground transition-colors basalt-motion hover:text-basalt-foreground data-[state=active]:text-basalt-selected-foreground disabled:pointer-events-none disabled:opacity-50",
			OVERLAY_MOTION,
			className,
		)}
		{...props}
	/>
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
			"basalt-focus basalt-focus-inset mt-basalt-space-lg text-basalt-base text-basalt-foreground data-[state=active]:animate-basalt-tab-in",
			OVERLAY_MOTION,
			className,
		)}
		{...props}
	/>
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
