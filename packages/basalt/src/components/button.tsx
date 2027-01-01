import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { useLinkComponent } from "../providers/link";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { wrapInlineControlLabels } from "../utils/inline-content";
import { Loader2 } from "../utils/internal-icons";
import { FOCUS_RING } from "../utils/overlay";

// Keep rounded corners inside the button's rectangular pointer target.
const buttonVariants = cva(
	`${BASALT_UI_CLASS} relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-basalt-control-gap whitespace-nowrap font-medium transition-[color,background-color,border-color,transform] basalt-motion before:absolute before:-inset-basalt-border-width ${FOCUS_RING} disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0`,
	{
		variants: {
			variant: {
				default:
					"bg-basalt-primary text-basalt-primary-foreground shadow-basalt-solid hover:bg-basalt-primary-hover active:scale-[0.975] motion-reduce:active:scale-100",
				secondary:
					"basalt-choice border border-basalt-input bg-basalt-control text-basalt-foreground shadow-basalt-control hover:border-basalt-input-hover hover:bg-basalt-hover active:scale-[0.975] motion-reduce:active:scale-100",
				destructive:
					"bg-basalt-danger-solid text-basalt-danger-solid-foreground shadow-basalt-solid hover:bg-basalt-danger-solid-hover active:scale-[0.975] motion-reduce:active:scale-100",
				outline:
					"basalt-choice border border-basalt-input bg-transparent hover:border-basalt-input-hover hover:bg-basalt-hover hover:text-basalt-accent-foreground active:scale-[0.975] motion-reduce:active:scale-100",
				ghost:
					"basalt-choice hover:bg-basalt-hover hover:text-basalt-accent-foreground active:scale-[0.975] motion-reduce:active:scale-100",
				link: "text-basalt-link underline-offset-4 hover:underline",
			},
			size: {
				md: "basalt-action rounded-basalt-md [&_svg]:size-basalt-icon",
				sm: "basalt-action basalt-action-sm rounded-basalt-sm [&_svg]:size-basalt-icon",
				lg: "basalt-action basalt-action-lg rounded-basalt-md [&_svg]:size-basalt-icon-lg",
				tile: "basalt-action-tile rounded-basalt-lg flex-col gap-basalt-space-lg whitespace-normal wrap-break-word shadow-basalt-card [&_svg]:size-basalt-icon-lg",
				icon: "basalt-action basalt-action-icon rounded-basalt-md shrink-0 [&_svg]:size-basalt-icon-lg",
				"icon-sm":
					"basalt-action basalt-action-icon-sm rounded-basalt-sm shrink-0 [&_svg]:size-basalt-icon",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "md",
		},
	},
);

export type ButtonBleed = "start" | "end" | "x";

const BLEED_CLASSES: Record<"sm" | "md" | "lg", Record<ButtonBleed, string>> = {
	sm: {
		start: "-ms-basalt-control-x-sm",
		end: "-me-basalt-control-x-sm",
		x: "-mx-basalt-control-x-sm",
	},
	md: {
		start: "-ms-basalt-control-x",
		end: "-me-basalt-control-x",
		x: "-mx-basalt-control-x",
	},
	lg: {
		start: "-ms-basalt-control-x-lg",
		end: "-me-basalt-control-x-lg",
		x: "-mx-basalt-control-x-lg",
	},
};

function bleedClass(
	bleed: ButtonBleed | undefined,
	size: VariantProps<typeof buttonVariants>["size"],
) {
	if (!bleed) return undefined;
	const tier = size === "sm" || size === "lg" ? size : "md";
	return BLEED_CLASSES[tier][bleed];
}

export interface ButtonProps
	extends
		Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type">,
		Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> {
	/**
	 * Visual style variant.
	 * @default "default"
	 */
	variant?: VariantProps<typeof buttonVariants>["variant"];
	/**
	 * Sizing preset.
	 * @default "md"
	 */
	size?: VariantProps<typeof buttonVariants>["size"];
	/**
	 * Pass control to child element slot.
	 *
	 * Note: Child element must forward props and ref in all states. When disabled or loading,
	 * asChild suppresses click, keyboard activation (Enter/Space), and pointer handlers on both
	 * child and parent while retaining browser default Tab navigation without trapping focus.
	 * To preserve single DOM node layout and avoid unexpected child layout shifts, no internal
	 * spinner is inserted in asChild loading mode; visual disabled state is expressed via aria-disabled.
	 *
	 * @default false
	 */
	asChild?: boolean;
	/**
	 * Button type attribute.
	 * @default "button"
	 */
	type?: React.ButtonHTMLAttributes<HTMLButtonElement>["type"];
	/**
	 * Display loading spinner and disable interactions.
	 * @default false
	 */
	loading?: boolean;
	/**
	 * Optional leading icon slot.
	 */
	icon?: React.ReactNode;
	/**
	 * Pull borderless buttons flush with adjacent text edges using negative inline margin
	 * while preserving the full hover/pointer hit area.
	 */
	bleed?: ButtonBleed;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			className,
			variant,
			size,
			bleed,
			asChild = false,
			type = "button",
			loading = false,
			icon,
			children,
			disabled,
			...props
		},
		ref,
	) => {
		const isDisabled = Boolean(disabled || loading);
		const resolvedClassName = cn(
			buttonVariants({ variant, size }),
			bleedClass(bleed, size),
			className,
		);

		if (asChild) {
			if (isDisabled && React.isValidElement(children)) {
				const childElement = children as React.ReactElement<Record<string, unknown>>;
				const isNativeButton =
					typeof childElement.type === "string" && childElement.type.toLowerCase() === "button";

				const blockActivationEvent = (event: React.SyntheticEvent | Event) => {
					event.preventDefault();
					event.stopPropagation();
					if (
						"stopImmediatePropagation" in event &&
						typeof event.stopImmediatePropagation === "function"
					) {
						event.stopImmediatePropagation();
					}
				};

				const handleKeyEvent = (event: React.KeyboardEvent) => {
					if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
						event.preventDefault();
					}
					event.stopPropagation();
					if (typeof event.nativeEvent?.stopImmediatePropagation === "function") {
						event.nativeEvent.stopImmediatePropagation();
					}
				};

				const blockedHandlers = {
					onClick: blockActivationEvent,
					onClickCapture: blockActivationEvent,
					onKeyDown: handleKeyEvent,
					onKeyDownCapture: handleKeyEvent,
					onKeyUp: handleKeyEvent,
					onKeyUpCapture: handleKeyEvent,
					onKeyPress: handleKeyEvent,
					onKeyPressCapture: handleKeyEvent,
					onMouseDown: blockActivationEvent,
					onMouseDownCapture: blockActivationEvent,
					onMouseUp: blockActivationEvent,
					onMouseUpCapture: blockActivationEvent,
					onPointerDown: blockActivationEvent,
					onPointerDownCapture: blockActivationEvent,
					onPointerUp: blockActivationEvent,
					onPointerUpCapture: blockActivationEvent,
					onAuxClick: blockActivationEvent,
					onAuxClickCapture: blockActivationEvent,
				};

				const sanitizedChild = React.cloneElement(childElement, {
					...blockedHandlers,
					...(isNativeButton ? { disabled: true } : {}),
					"aria-disabled": true,
					"aria-busy": loading ? true : undefined,
					tabIndex: -1,
				});

				const slotProps: Record<string, unknown> = {
					...props,
					...blockedHandlers,
					"aria-disabled": true,
					"aria-busy": loading ? "true" : undefined,
					tabIndex: -1,
				};
				if (isNativeButton) {
					slotProps.disabled = true;
				}

				return (
					<Slot className={resolvedClassName} ref={ref} {...slotProps}>
						{sanitizedChild}
					</Slot>
				);
			}

			return (
				<Slot className={resolvedClassName} ref={ref} {...props}>
					{children}
				</Slot>
			);
		}

		const hasIcon = icon !== undefined && icon !== null && icon !== false;
		const hasChildren = children !== undefined && children !== null && children !== false;
		const overlayLoading = loading && !hasIcon && hasChildren;
		const iconNode = loading ? (
			hasIcon || !hasChildren ? (
				<Loader2 className="animate-basalt-spin motion-reduce:animate-none" aria-hidden="true" />
			) : null
		) : (
			icon
		);
		const content = wrapInlineControlLabels(children, {
			hasElementSibling: Boolean(iconNode),
		});
		return (
			<button
				className={resolvedClassName}
				ref={ref}
				type={type}
				disabled={isDisabled}
				aria-busy={loading || undefined}
				{...props}
			>
				{overlayLoading ? (
					<>
						<span
							data-slot="button-label"
							className="pointer-events-none inline-flex items-center gap-basalt-control-gap opacity-0 select-none"
						>
							{content}
						</span>
						<span
							aria-hidden="true"
							data-slot="button-spinner"
							className="pointer-events-none absolute inset-0 inline-flex items-center justify-center"
						>
							<Loader2 className="animate-basalt-spin motion-reduce:animate-none" />
						</span>
					</>
				) : (
					<>
						{iconNode}
						{content}
					</>
				)}
			</button>
		);
	},
);
Button.displayName = "Button";

export interface LinkButtonProps
	extends
		React.AnchorHTMLAttributes<HTMLAnchorElement>,
		Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> {
	/**
	 * Visual style variant.
	 * @default "default"
	 */
	variant?: VariantProps<typeof buttonVariants>["variant"];
	/**
	 * Sizing preset.
	 * @default "md"
	 */
	size?: VariantProps<typeof buttonVariants>["size"];
	/**
	 * Optional leading icon slot.
	 */
	icon?: React.ReactNode;
	/**
	 * Pull borderless link buttons flush with adjacent text edges using negative inline margin.
	 */
	bleed?: ButtonBleed;
}

export const LinkButton = React.forwardRef<HTMLAnchorElement, LinkButtonProps>(
	({ className, variant, size, bleed, icon, children, href, ...props }, ref) => {
		const classes = cn(buttonVariants({ variant, size }), bleedClass(bleed, size), className);
		const content = wrapInlineControlLabels(children, {
			hasElementSibling: icon !== undefined && icon !== null && icon !== false,
		});
		const LinkComp = useLinkComponent();
		if (href === undefined || LinkComp === "a") {
			return (
				<a ref={ref} href={href} className={classes} {...props}>
					{icon}
					{content}
				</a>
			);
		}
		const CustomLink = LinkComp as React.ComponentType<
			React.AnchorHTMLAttributes<HTMLAnchorElement> & {
				href: string;
				ref?: React.Ref<HTMLAnchorElement>;
			}
		>;
		return (
			<CustomLink ref={ref} href={href} className={classes} {...props}>
				{icon}
				{content}
			</CustomLink>
		);
	},
);
LinkButton.displayName = "LinkButton";

export { buttonVariants };
