import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { ArrowDown, ArrowUp, ArrowUpDown } from "../utils/internal-icons";

/** Logical inline alignment. Maps to CSS `text-align: start | end`. */
export type TableTextAlign = "start" | "end";
export type TableSortDirection = "asc" | "desc";

export type TableProps = {
	/** Paint alternating rows. @default false */
	striped?: boolean;
	/** Row density. @default "default" */
	density?: "default" | "compact";
	/**
	 * Additional classes for the table.
	 */
	className?: string;
};

export const Table = React.forwardRef<
	HTMLTableElement,
	TableProps & React.HTMLAttributes<HTMLTableElement>
>(({ className, striped = false, density = "default", ...props }, ref) => (
	<table
		ref={ref}
		data-slot="table"
		data-basalt-table=""
		data-striped={striped ? "true" : undefined}
		data-density={density === "compact" ? "compact" : undefined}
		className={cn(
			BASALT_UI_CLASS,
			"w-full border-separate border-spacing-0 caption-bottom text-start text-basalt-md leading-[var(--basalt-line-body)] text-basalt-foreground",
			className,
		)}
		{...props}
	/>
));
Table.displayName = "Table";

export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
	(props, ref) => <thead ref={ref} data-slot="table-header" {...props} />,
);
TableHeader.displayName = "TableHeader";

export interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>((props, ref) => (
	<tbody ref={ref} data-slot="table-body" {...props} />
));
TableBody.displayName = "TableBody";

export interface TableFooterProps extends React.HTMLAttributes<HTMLTableSectionElement> {}

export const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(
	(props, ref) => <tfoot ref={ref} data-slot="table-footer" {...props} />,
);
TableFooter.displayName = "TableFooter";

export type TableRowVariant = "default" | "selected";

export type TableRowProps = {
	/**
	 * Highlight the row as selected.
	 * @default "default"
	 */
	variant?: TableRowVariant;
	/**
	 * Additional classes for the row.
	 */
	className?: string;
};

export const TableRow = React.forwardRef<
	HTMLTableRowElement,
	TableRowProps & React.HTMLAttributes<HTMLTableRowElement>
>(({ className, variant = "default", ...props }, ref) => (
	<tr
		ref={ref}
		data-slot="table-row"
		data-selected={variant === "selected" ? "true" : undefined}
		{...props}
		className={className}
	/>
));
TableRow.displayName = "TableRow";

function textAlignClass(textAlign?: TableTextAlign) {
	if (textAlign === "end") return "text-end tabular-nums";
	if (textAlign === "start") return "text-start";
}

export type TableHeadProps = {
	/**
	 * Additional classes for the header cell.
	 */
	className?: string;
	/**
	 * Logical inline alignment. Omitted headers keep `text-start` unless native `align` is set.
	 */
	textAlign?: TableTextAlign;
};

export const TableHead = React.forwardRef<
	HTMLTableCellElement,
	TableHeadProps & React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, textAlign, align, ...props }, ref) => (
	<th
		ref={ref}
		data-slot="table-head"
		className={cn(
			"relative h-basalt-table-row whitespace-nowrap border-b border-basalt-border ps-basalt-table-x pe-basalt-table-x py-basalt-table-y has-[[data-slot=table-sortable-header]]:py-0 align-middle text-basalt-sm font-medium text-basalt-muted-foreground",
			textAlignClass(textAlign) ?? (align == null ? "text-start" : undefined),
			className,
		)}
		align={align}
		{...props}
	/>
));
TableHead.displayName = "TableHead";

export type TableCellProps = {
	/**
	 * Additional classes for the cell.
	 */
	className?: string;
	/**
	 * Logical inline alignment. Omitted cells inherit from the table or row. Native HTML `align` is unchanged.
	 */
	textAlign?: TableTextAlign;
};

export const TableCell = React.forwardRef<
	HTMLTableCellElement,
	TableCellProps & React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, textAlign, ...props }, ref) => (
	<td
		ref={ref}
		data-slot="table-cell"
		className={cn(
			"relative h-basalt-table-row ps-basalt-table-x pe-basalt-table-x py-basalt-table-y align-middle",
			textAlignClass(textAlign),
			className,
		)}
		{...props}
	/>
));
TableCell.displayName = "TableCell";

export type TableCaptionProps = {
	/**
	 * Additional classes for the caption.
	 */
	className?: string;
};

export const TableCaption = React.forwardRef<
	HTMLTableCaptionElement,
	TableCaptionProps & React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
	<caption
		ref={ref}
		data-slot="table-caption"
		className={cn(
			"px-basalt-panel-x py-basalt-panel-y text-basalt-md text-basalt-muted-foreground",
			className,
		)}
		{...props}
	/>
));
TableCaption.displayName = "TableCaption";

export type TableSortableHeaderProps = {
	children: React.ReactNode;
	/**
	 * Logical control layout. `end` places the sort icon inward of the label.
	 * @default "start"
	 */
	textAlign?: TableTextAlign;
	/**
	 * Current sort direction when this column is sorted.
	 */
	sorted?: TableSortDirection;
	className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children" | "className">;

function SortIcon({ sorted }: { sorted?: TableSortDirection }) {
	const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
	return (
		<Icon
			aria-hidden="true"
			className={cn(
				"size-basalt-icon-sm shrink-0",
				!sorted &&
					"opacity-0 transition-opacity basalt-motion group-hover:opacity-60 group-focus-visible:opacity-60 motion-reduce:transition-none",
			)}
		/>
	);
}

export const TableSortableHeader = React.forwardRef<HTMLButtonElement, TableSortableHeaderProps>(
	({ children, textAlign = "start", sorted, className, ...props }, ref) => {
		const label = (
			<span className="flex min-w-0 items-center gap-basalt-control-gap truncate">{children}</span>
		);
		const icon = <SortIcon sorted={sorted} />;
		return (
			<button
				type="button"
				ref={ref}
				data-slot="table-sortable-header"
				className={cn(
					"basalt-focus basalt-touch-target group flex w-full cursor-pointer items-center gap-basalt-space-sm rounded-basalt-xs border-0 bg-transparent px-0 py-basalt-table-y font-inherit text-inherit font-medium",
					textAlign === "end" ? "justify-end text-end" : "text-start",
					className,
				)}
				{...props}
			>
				{textAlign === "end" ? (
					<>
						{icon}
						{label}
					</>
				) : (
					<>
						{label}
						{icon}
					</>
				)}
			</button>
		);
	},
);
TableSortableHeader.displayName = "TableSortableHeader";
