import type * as DialogPrimitive from "@radix-ui/react-dialog";
import type { DialogProps } from "@radix-ui/react-dialog";
import { Command as CommandPrimitive } from "cmdk";
import * as React from "react";
import { cn } from "../utils/cn";
import { Search } from "../utils/internal-icons";
import { type SelectionIndicatorState, useSelectionIndicator } from "../utils/selection-indicator";
import { Dialog, DialogContent, type DialogSize, DialogTitle, DialogTrigger } from "./dialog";

const Command = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive>,
	React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...props }, ref) => (
	<CommandPrimitive
		ref={ref}
		className={cn(
			"flex min-h-0 flex-1 w-full flex-col overflow-hidden rounded-basalt-inherit bg-basalt-popover text-basalt-popover-foreground",
			className,
		)}
		{...props}
	/>
));
Command.displayName = CommandPrimitive.displayName;

export interface CommandPaletteProps extends Omit<
	DialogProps,
	"open" | "defaultOpen" | "onOpenChange" | "children" | "modal"
> {
	/**
	 * Command palette structure elements, including CommandPaletteTrigger and inner command items.
	 * Note: Triggers must be direct children of CommandPalette (child.type === CommandPaletteTrigger)
	 * to be separated from modal dialog content. Wrapping triggers in Fragments or HOCs will cause
	 * them to be treated as modal content.
	 */
	children?: React.ReactNode;
	/**
	 * The controlled open state of the command palette dialog.
	 */
	open?: boolean;
	/**
	 * The uncontrolled initial open state of the command palette dialog.
	 * @default false
	 */
	defaultOpen?: boolean;
	/**
	 * Called when the open state changes.
	 */
	onOpenChange?: (open: boolean) => void;
	/**
	 * Filter items as the query changes.
	 * @default true
	 */
	shouldFilter?: boolean;
	/**
	 * The modality of the dialog. When set to true, interaction with outside elements
	 * will be disabled and only dialog content will be visible to screen readers.
	 * @default true
	 */
	modal?: boolean;
	/**
	 * Width preset of the command palette dialog panel.
	 * @default "lg"
	 */
	size?: DialogSize;
	/**
	 * Optional classes merged onto the dialog content panel.
	 */
	className?: string;
}

type RadixDialogTriggerProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>;

export interface CommandPaletteTriggerProps extends Omit<RadixDialogTriggerProps, "asChild"> {
	/**
	 * Change the default rendered button element to the child element, merging props and behavior.
	 * CommandPaletteTrigger is an alias for DialogTrigger; forwards ref to HTMLButtonElement and inherits native button attributes.
	 * @default false
	 */
	asChild?: RadixDialogTriggerProps["asChild"];
}

export const CommandPaletteTrigger = DialogTrigger;

function focusCommandInput(event: Event) {
	const input = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLInputElement>(
		"[cmdk-input]",
	);
	if (!input) return;
	event.preventDefault();
	input.focus({ preventScroll: true });
}

export function CommandPalette({
	children,
	shouldFilter,
	size = "lg",
	className,
	...props
}: CommandPaletteProps) {
	const kids = React.Children.toArray(children);
	const triggers = kids.filter(
		(child) => React.isValidElement(child) && child.type === CommandPaletteTrigger,
	);
	const content = kids.filter(
		(child) => !(React.isValidElement(child) && child.type === CommandPaletteTrigger),
	);
	return (
		<Dialog {...props}>
			{triggers}
			<DialogContent
				size={size}
				showCloseButton={false}
				aria-describedby={undefined}
				onOpenAutoFocus={focusCommandInput}
				className={cn(
					"flex h-[min(28rem,calc(100dvh-2rem-var(--basalt-safe-top)-var(--basalt-safe-bottom)))] flex-col gap-0 overflow-hidden p-0 sm:p-0",
					className,
				)}
			>
				<DialogTitle className="sr-only">Command Palette</DialogTitle>
				<Command
					label="Command Palette"
					{...(shouldFilter !== undefined && { shouldFilter })}
					className="[&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0"
				>
					{content}
				</Command>
			</DialogContent>
		</Dialog>
	);
}

type RadixCommandInputProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>;

export interface CommandInputProps extends Omit<
	RadixCommandInputProps,
	"value" | "onValueChange" | "asChild"
> {
	/**
	 * Optional controlled state for the search input value.
	 * Note: Underlying cmdk input excludes standard onChange/type props in favor of value/onValueChange.
	 */
	value?: RadixCommandInputProps["value"];
	/**
	 * Event handler called when the search value changes.
	 */
	onValueChange?: RadixCommandInputProps["onValueChange"];
	/**
	 * Change the default rendered input element to the child element, merging props and behavior.
	 * CommandInput forwards ref to HTMLInputElement and inherits native input attributes (excluding onChange/type).
	 * Note: When aria-label is omitted, defaults to placeholder if string, or "Command Palette".
	 * @default false
	 */
	asChild?: RadixCommandInputProps["asChild"];
	/**
	 * Optional leading slot rendered before the search input (e.g. a scope selector).
	 * Replaces the default search icon when provided; pass `null` to omit.
	 */
	leading?: React.ReactNode;
	/**
	 * Optional trailing slot rendered after the search input (e.g. filter or action buttons).
	 */
	trailing?: React.ReactNode;
}

export const CommandInput = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive.Input>,
	CommandInputProps
>(({ className, leading, trailing, ...props }, ref) => (
	<div
		className="flex shrink-0 items-center gap-basalt-row-gap border-b border-basalt-border p-basalt-menu-inset"
		cmdk-input-wrapper=""
	>
		{leading === undefined ? (
			<Search
				className="ms-basalt-row-x size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
				aria-hidden="true"
			/>
		) : leading !== null ? (
			<div className="flex shrink-0 items-center">{leading}</div>
		) : null}
		<CommandPrimitive.Input
			ref={ref}
			className={cn(
				"flex h-basalt-control min-w-0 flex-1 bg-transparent text-basalt-base text-basalt-foreground outline-none ring-0 shadow-none placeholder:text-basalt-muted-foreground focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
				leading === null && "ps-basalt-row-x",
				!trailing && "pe-basalt-row-x",
				className,
			)}
			{...props}
			aria-label={
				props["aria-label"] ??
				(typeof props.placeholder === "string" ? props.placeholder : "Command Palette")
			}
		/>
		{trailing ? (
			<div className="flex shrink-0 items-center gap-basalt-space-sm">{trailing}</div>
		) : null}
	</div>
));
CommandInput.displayName = CommandPrimitive.Input.displayName;

type RadixCommandListProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>;

export interface CommandListProps extends Omit<RadixCommandListProps, "label" | "asChild"> {
	/**
	 * Accessible label for this list of suggestions. Not shown visibly.
	 * @default "Suggestions"
	 */
	label?: RadixCommandListProps["label"];
	/**
	 * Change the default rendered div element to the child element, merging props and behavior.
	 * CommandList forwards ref to HTMLDivElement and inherits native div attributes.
	 * @default false
	 */
	asChild?: RadixCommandListProps["asChild"];
}

function measureCommandItem(item: HTMLElement, root: HTMLElement) {
	let left = 0;
	let top = 0;
	for (
		let node: HTMLElement | null = item;
		node && node !== root;
		node = node.offsetParent as HTMLElement | null
	) {
		left += node.offsetLeft;
		top += node.offsetTop;
	}
	return { left, top, width: item.offsetWidth, height: item.offsetHeight };
}

function applyCommandGeometry(node: HTMLElement, state: SelectionIndicatorState) {
	node.style.setProperty("--basalt-command-left", `${state.left}px`);
	node.style.setProperty("--basalt-command-top", `${state.top}px`);
	node.style.setProperty("--basalt-command-width", `${state.visible ? state.width : 0}px`);
	node.style.setProperty("--basalt-command-height", `${state.visible ? state.height : 0}px`);
	node.setAttribute("data-basalt-command-animated", String(state.animated));
}

export const CommandList = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive.List>,
	CommandListProps
>(({ className, style, ...props }, ref) => {
	const { ref: listRef } = useSelectionIndicator({
		itemSelector: '[cmdk-item][data-selected="true"]:not([data-disabled="true"])',
		mapGeometry: measureCommandItem,
		applyGeometry: applyCommandGeometry,
		ref,
	});
	return (
		<CommandPrimitive.List
			ref={listRef}
			className={cn(
				"basalt-command-list relative isolate min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-basalt-menu-inset",
				className,
			)}
			{...props}
			style={style}
		/>
	);
});
CommandList.displayName = CommandPrimitive.List.displayName;

type RadixCommandEmptyProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>;

export interface CommandEmptyProps extends Omit<RadixCommandEmptyProps, "asChild"> {
	/**
	 * Change the default rendered div element to the child element, merging props and behavior.
	 * CommandEmpty forwards ref to HTMLDivElement and inherits native div attributes.
	 * Note: cmdk Empty does not support forceMount.
	 * @default false
	 */
	asChild?: RadixCommandEmptyProps["asChild"];
}

export const CommandEmpty = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive.Empty>,
	CommandEmptyProps
>(({ className, ...props }, ref) => (
	<CommandPrimitive.Empty
		ref={ref}
		className={cn(
			"px-basalt-row-x py-basalt-card-lg text-center text-basalt-base text-basalt-muted-foreground",
			className,
		)}
		{...props}
	/>
));
CommandEmpty.displayName = CommandPrimitive.Empty.displayName;

type RadixCommandGroupProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>;

export interface CommandGroupProps extends Omit<
	RadixCommandGroupProps,
	"heading" | "value" | "forceMount" | "asChild"
> {
	/**
	 * Heading to render for this group of command items.
	 */
	heading?: RadixCommandGroupProps["heading"];
	/**
	 * Unique value identifying this group. If no heading is provided, value must be specified.
	 */
	value?: RadixCommandGroupProps["value"];
	/**
	 * Whether this group is forcibly rendered regardless of filtering state.
	 */
	forceMount?: RadixCommandGroupProps["forceMount"];
	/**
	 * Change the default rendered div element to the child element, merging props and behavior.
	 * CommandGroup forwards ref to HTMLDivElement and inherits native div attributes.
	 * @default false
	 */
	asChild?: RadixCommandGroupProps["asChild"];
}

export const CommandGroup = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive.Group>,
	CommandGroupProps
>(({ className, ...props }, ref) => (
	<CommandPrimitive.Group
		ref={ref}
		className={cn(
			"overflow-hidden py-basalt-space-sm text-basalt-foreground [&_[cmdk-group-heading]]:px-basalt-space-lg [&_[cmdk-group-heading]]:py-basalt-space-sm [&_[cmdk-group-heading]]:text-basalt-sm [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-basalt-muted-foreground",
			className,
		)}
		{...props}
	/>
));
CommandGroup.displayName = CommandPrimitive.Group.displayName;

type RadixCommandSeparatorProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>;

export interface CommandSeparatorProps extends Omit<
	RadixCommandSeparatorProps,
	"alwaysRender" | "asChild"
> {
	/**
	 * Whether this separator should always be rendered. Useful when automatic filtering is disabled.
	 * When false (default), visible only when the search query is empty.
	 */
	alwaysRender?: RadixCommandSeparatorProps["alwaysRender"];
	/**
	 * Change the default rendered div element to the child element, merging props and behavior.
	 * CommandSeparator forwards ref to HTMLDivElement and inherits native div attributes.
	 * @default false
	 */
	asChild?: RadixCommandSeparatorProps["asChild"];
}

export const CommandSeparator = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive.Separator>,
	CommandSeparatorProps
>(({ className, ...props }, ref) => (
	<CommandPrimitive.Separator
		ref={ref}
		className={cn("-mx-basalt-menu-inset my-basalt-space-sm h-px bg-basalt-border", className)}
		{...props}
	/>
));
CommandSeparator.displayName = CommandPrimitive.Separator.displayName;

type RadixCommandItemProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>;

export interface CommandItemProps extends Omit<
	RadixCommandItemProps,
	"disabled" | "onSelect" | "value" | "keywords" | "forceMount" | "asChild"
> {
	/**
	 * Whether this item is currently disabled from selection.
	 * @default false
	 */
	disabled?: RadixCommandItemProps["disabled"];
	/**
	 * Event handler called when this item is selected via click or keyboard.
	 * Note: cmdk passes the item's resolved value string `(value: string) => void`,
	 * not a standard DOM SelectEvent.
	 */
	onSelect?: RadixCommandItemProps["onSelect"];
	/**
	 * Unique value identifying this item during filtering and selection.
	 * Inferred from children/textContent if omitted.
	 */
	value?: RadixCommandItemProps["value"];
	/**
	 * Optional additional keywords matched during filtering.
	 */
	keywords?: RadixCommandItemProps["keywords"];
	/**
	 * Whether this item is forcibly rendered regardless of query filtering.
	 * Inherits forceMount from parent CommandGroup when omitted.
	 */
	forceMount?: RadixCommandItemProps["forceMount"];
	/**
	 * Change the default rendered div element to the child element, merging props and behavior.
	 * CommandItem forwards ref to HTMLDivElement and inherits native div attributes.
	 * @default false
	 */
	asChild?: RadixCommandItemProps["asChild"];
}

export const CommandItem = React.forwardRef<
	React.ElementRef<typeof CommandPrimitive.Item>,
	CommandItemProps
>(({ className, ...props }, ref) => (
	<CommandPrimitive.Item
		ref={ref}
		className={cn(
			"relative z-10 flex cursor-default items-center gap-basalt-space-lg rounded-basalt-sm px-basalt-space-lg py-basalt-space-md text-basalt-base leading-basalt-row outline-hidden select-none data-[disabled=true]:pointer-events-none data-[selected=true]:text-basalt-accent-foreground data-[disabled=true]:opacity-50",
			className,
		)}
		{...props}
	/>
));
CommandItem.displayName = CommandPrimitive.Item.displayName;

export interface CommandItemMetaProps extends React.HTMLAttributes<HTMLSpanElement> {}

export function CommandItemMeta({ className, ...props }: CommandItemMetaProps) {
	return (
		<span
			className={cn(
				"inline-flex min-w-0 items-center gap-basalt-space-sm truncate text-basalt-sm text-basalt-muted-foreground",
				className,
			)}
			{...props}
		/>
	);
}
CommandItemMeta.displayName = "CommandItemMeta";

export interface CommandItemTrailingProps extends React.HTMLAttributes<HTMLSpanElement> {}

export function CommandItemTrailing({ className, ...props }: CommandItemTrailingProps) {
	return (
		<span
			className={cn(
				"ms-auto flex shrink-0 items-center gap-basalt-space-lg text-basalt-sm text-basalt-muted-foreground tabular-nums",
				className,
			)}
			{...props}
		/>
	);
}
CommandItemTrailing.displayName = "CommandItemTrailing";

export interface CommandShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {}

export function CommandShortcut({ className, ...props }: CommandShortcutProps) {
	return (
		<span
			className={cn(
				"ms-auto text-basalt-sm tracking-widest text-basalt-muted-foreground",
				className,
			)}
			{...props}
		/>
	);
}
CommandShortcut.displayName = "CommandShortcut";
