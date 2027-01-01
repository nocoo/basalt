import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";

export type DescriptionListColumns = 1 | 2 | 3;

export type DescriptionListProps = HTMLAttributes<HTMLDListElement> & {
	/**
	 * Number of term/value columns from the small breakpoint up.
	 * @default 2
	 */
	columns?: DescriptionListColumns;
};

const COLUMN_CLASS: Record<DescriptionListColumns, string> = {
	1: "sm:grid-cols-1",
	2: "sm:grid-cols-2",
	3: "sm:grid-cols-3",
};

function DescriptionListRoot({ className, columns = 2, ...props }: DescriptionListProps) {
	return (
		<dl
			className={cn(
				BASALT_UI_CLASS,
				"grid grid-cols-1 gap-x-basalt-layout gap-y-basalt-layout-sm text-basalt-base",
				COLUMN_CLASS[columns],
				className,
			)}
			{...props}
		/>
	);
}
DescriptionListRoot.displayName = "DescriptionList";

export type DescriptionListItemProps = HTMLAttributes<HTMLDivElement> & {
	/**
	 * Term shown above the value.
	 */
	term: ReactNode;
};

function DescriptionListItem({ term, className, children, ...props }: DescriptionListItemProps) {
	return (
		<div className={cn("min-w-0", className)} {...props}>
			<dt className="text-basalt-sm text-basalt-muted-foreground">{term}</dt>
			<dd className="mt-basalt-space-sm wrap-break-word text-basalt-foreground">{children}</dd>
		</div>
	);
}
DescriptionListItem.displayName = "DescriptionList.Item";

export const DescriptionList = Object.assign(DescriptionListRoot, {
	Item: DescriptionListItem,
});
