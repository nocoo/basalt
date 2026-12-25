import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { Pagination } from "./pagination";

export interface TablePagerRange {
	start: number;
	end: number;
	totalCount: number;
}

export interface TablePagerProps {
	/** 1-based current page. */
	page?: number;
	/**
	 * Uncontrolled 1-based initial page.
	 * @default 1
	 */
	defaultPage?: number;
	/** Number of rows on each page. */
	pageSize: number;
	/** Total number of rows. */
	totalCount: number;
	/** Called with the next 1-based page. */
	onPageChange?: (page: number) => void;
	/**
	 * Disable every pagination control while keeping the range visible.
	 * @default false
	 */
	disabled?: boolean;
	/** Replace the default range copy with a custom node. */
	formatRange?: (range: TablePagerRange) => React.ReactNode;
	/** Accessible name forwarded to the inner pagination nav landmark. */
	"aria-label"?: string;
	/** Additional classes for the pager bar. */
	className?: string;
}

function defaultRangeText({ start, end, totalCount }: TablePagerRange) {
	if (totalCount === 0) {
		return "No results";
	}
	return `Showing ${start}–${end} of ${totalCount}`;
}

export const TablePager = React.forwardRef<HTMLDivElement, TablePagerProps>(
	(
		{
			"aria-label": ariaLabel,
			className,
			defaultPage = 1,
			disabled = false,
			formatRange,
			onPageChange,
			page,
			pageSize,
			totalCount,
		},
		ref,
	) => {
		const [internalPage, setInternalPage] = React.useState(defaultPage);
		const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
		const current = Math.min(pageCount, Math.max(1, page ?? internalPage));
		const range: TablePagerRange =
			totalCount === 0
				? { start: 0, end: 0, totalCount }
				: {
						start: (current - 1) * pageSize + 1,
						end: Math.min(current * pageSize, totalCount),
						totalCount,
					};

		return (
			<div
				ref={ref}
				data-slot="table-pager"
				className={cn(
					BASALT_UI_CLASS,
					"flex flex-col gap-basalt-space-lg md:flex-row md:items-center md:justify-between",
					className,
				)}
			>
				<p className="text-basalt-sm tabular-nums text-basalt-muted-foreground">
					{formatRange ? formatRange(range) : defaultRangeText(range)}
				</p>
				<Pagination
					aria-label={ariaLabel}
					page={current}
					pageCount={pageCount}
					disabled={disabled}
					onPageChange={(next) => {
						if (page === undefined) {
							setInternalPage(next);
						}
						onPageChange?.(next);
					}}
				/>
			</div>
		);
	},
);
TablePager.displayName = "TablePager";
