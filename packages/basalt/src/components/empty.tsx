import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";

export interface EmptyProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
	/**
	 * Primary title text displayed in the empty state.
	 *
	 * @default "No results"
	 */
	title?: string;

	/**
	 * Secondary supporting description text rendered below the title.
	 */
	description?: string;

	/**
	 * Visual icon element rendered above the title.
	 */
	icon?: ReactNode;

	/**
	 * Interactive call-to-action element (e.g. Button or Link) rendered below content.
	 */
	action?: ReactNode;

	/**
	 * Custom supporting content or custom layout rendered between description and action.
	 */
	children?: ReactNode;
	/**
	 * Vertical density and visual hierarchy scale.
	 *
	 * @default "md"
	 */
	size?: "sm" | "md";
}

export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
	{ title = "No results", description, icon, action, children, size = "md", className, ...props },
	ref,
) {
	const isSm = size === "sm";
	return (
		<div
			ref={ref}
			data-slot="empty"
			data-size={size}
			className={cn(
				BASALT_UI_CLASS,
				"flex flex-col items-center text-center",
				isSm
					? "gap-basalt-space-lg px-basalt-card-sm py-basalt-card"
					: "gap-basalt-card-sm px-basalt-card py-basalt-card-lg",
				className,
			)}
			{...props}
		>
			{icon ? (
				<div
					className={cn(
						"flex items-center justify-center bg-basalt-well text-basalt-muted-foreground shadow-basalt-well",
						isSm
							? "size-basalt-8 rounded-basalt-md [&_svg]:size-basalt-icon"
							: "size-basalt-10 rounded-basalt-lg [&_svg]:size-basalt-icon-lg",
					)}
				>
					{icon}
				</div>
			) : null}
			<div className="space-y-basalt-space-sm">
				<p
					className={cn(
						"text-balance text-basalt-foreground",
						isSm ? "text-basalt-base font-medium" : "text-basalt-lg font-semibold",
					)}
				>
					{title}
				</p>
				{description ? (
					<p
						className={cn(
							"max-w-[42ch] text-pretty text-basalt-muted-foreground",
							isSm ? "text-basalt-sm" : "text-basalt-base",
						)}
					>
						{description}
					</p>
				) : null}
			</div>
			{children !== undefined && children !== null ? (
				<div className="text-basalt-sm text-basalt-muted-foreground">{children}</div>
			) : null}
			{action !== undefined && action !== null ? (
				<div className="mt-basalt-space-sm flex items-center justify-center gap-basalt-space-lg">
					{action}
				</div>
			) : null}
		</div>
	);
});

Empty.displayName = "Empty";
