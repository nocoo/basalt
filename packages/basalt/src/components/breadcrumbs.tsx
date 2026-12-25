import { Fragment, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { ChevronRight } from "../utils/internal-icons";
import { Link } from "./link";

const crumbTypeClass = "text-basalt-base font-normal";

export interface BreadcrumbItem {
	/**
	 * Navigation target URL. When omitted, item renders as unlinked text (and only receives aria-current="page" if it is the final item).
	 */
	href?: string;
	/**
	 * Content label rendered inside the breadcrumb segment.
	 */
	label: ReactNode;
	/**
	 * Optional leading icon rendered before the label.
	 */
	icon?: ReactNode;
}

export interface BreadcrumbsProps {
	/**
	 * List of breadcrumb segments ({ label: ReactNode, href?: string, icon?: ReactNode }[]) in hierarchical order from root to current page.
	 * Only the final item in the array without an href receives aria-current="page".
	 * Interactive items render via Link, delegating routing to LinkProvider when configured.
	 * Component only accepts items and className without native HTML rest attribute forwarding or forwarded ref.
	 */
	items: BreadcrumbItem[];
	/**
	 * Optional class name applied to the outer nav element.
	 */
	className?: string;
	/**
	 * Accessible name of the breadcrumb `nav` landmark; localize it for non-English apps.
	 * @default "Breadcrumb"
	 */
	"aria-label"?: string;
}

export function Breadcrumbs({ items, className, "aria-label": ariaLabel }: BreadcrumbsProps) {
	const collapseMiddle = items.length > 2;
	return (
		<nav
			aria-label={ariaLabel ?? "Breadcrumb"}
			className={cn(
				BASALT_UI_CLASS,
				"min-w-0 text-basalt-base font-normal text-basalt-muted-foreground",
				className,
			)}
		>
			<ol className="m-0 flex min-w-0 list-none items-center gap-basalt-space-sm whitespace-nowrap p-0">
				{items.map((item, index) => {
					const isLast = index === items.length - 1;
					const isMiddle = collapseMiddle && index > 0 && !isLast;
					const current = isLast && !item.href;
					const icon = item.icon ? (
						<span aria-hidden="true" className="inline-flex shrink-0 items-center">
							{item.icon}
						</span>
					) : null;
					return (
						<Fragment key={`${String(item.label)}-${index}`}>
							<li
								className={cn(
									isMiddle ? "hidden shrink-0 sm:flex" : "flex",
									isLast ? "min-w-0" : "shrink-0",
									"items-center gap-basalt-space-sm",
								)}
							>
								{index > 0 ? (
									<ChevronRight className="size-basalt-icon-sm shrink-0" aria-hidden="true" />
								) : null}
								{item.href ? (
									<Link
										href={item.href}
										className={cn(
											crumbTypeClass,
											"basalt-touch-target inline-flex min-h-basalt-touch items-center gap-basalt-space-sm text-basalt-muted-foreground no-underline transition-colors basalt-motion hover:text-basalt-foreground sm:min-h-0",
											isLast && "min-w-0",
										)}
									>
										{icon}
										{isLast ? <span className="truncate">{item.label}</span> : item.label}
									</Link>
								) : icon ? (
									<span
										aria-current={current ? "page" : undefined}
										className={cn(
											crumbTypeClass,
											"inline-flex items-center gap-basalt-space-sm",
											isLast && "min-w-0",
											current ? "text-basalt-foreground" : "text-basalt-muted-foreground",
										)}
									>
										{icon}
										<span className={isLast ? "truncate" : undefined}>{item.label}</span>
									</span>
								) : (
									<span
										aria-current={current ? "page" : undefined}
										className={cn(
											crumbTypeClass,
											isLast && "min-w-0 truncate",
											current ? "text-basalt-foreground" : "text-basalt-muted-foreground",
										)}
									>
										{item.label}
									</span>
								)}
							</li>
							{collapseMiddle && index === 0 ? (
								<li
									aria-hidden="true"
									data-slot="breadcrumb-ellipsis"
									className="flex shrink-0 items-center gap-basalt-space-sm sm:hidden"
								>
									<ChevronRight className="size-basalt-icon-sm shrink-0" aria-hidden="true" />
									<span>…</span>
								</li>
							) : null}
						</Fragment>
					);
				})}
			</ol>
		</nav>
	);
}
