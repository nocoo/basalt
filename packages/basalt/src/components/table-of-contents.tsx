import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";

export type TableOfContentsProps = {
	/**
	 * Accessible name and heading. Pass an empty string to hide the heading.
	 * @default "On this page"
	 */
	title?: string;
	/**
	 * Section items.
	 */
	children: ReactNode;
	/**
	 * Additional classes for the nav.
	 */
	className?: string;
};

export function TableOfContents({
	title = "On this page",
	children,
	className,
}: TableOfContentsProps) {
	return (
		<nav
			aria-label={title || "On this page"}
			className={cn(BASALT_UI_CLASS, "text-basalt-base", className)}
		>
			{title ? (
				<p className="mb-basalt-space-lg text-basalt-sm font-semibold tracking-wider text-basalt-muted-foreground uppercase">
					{title}
				</p>
			) : null}
			<ul className="flex flex-col gap-basalt-space-lg border-s-2 border-basalt-border">
				{children}
			</ul>
		</nav>
	);
}

export type TableOfContentsItemProps = {
	/**
	 * Mark the current section.
	 * @default false
	 */
	active?: boolean;
	/**
	 * Optional in-page href. Renders a link when set.
	 */
	href?: string;
	/**
	 * Section label.
	 */
	children: ReactNode;
};

export function TableOfContentsItem({ active, href, children }: TableOfContentsItemProps) {
	const className = cn(
		"block border-s-2 py-basalt-space-xs ps-basalt-space-lg",
		active
			? "border-basalt-link font-medium text-basalt-foreground"
			: "border-transparent text-basalt-muted-foreground",
	);
	return (
		<li className="-ms-basalt-space-xs">
			{href ? (
				<a
					href={href}
					aria-current={active ? "location" : undefined}
					className={cn(className, "basalt-focus basalt-focus-inset rounded-e-basalt-xs")}
				>
					{children}
				</a>
			) : (
				<span aria-current={active ? "location" : undefined} className={className}>
					{children}
				</span>
			)}
		</li>
	);
}
