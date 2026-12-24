import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { X } from "../utils/internal-icons";
import { Button } from "./button";

export interface FilterBarProps {
	/** Accessible group name. */
	label: string;
	/** Application-owned search, select, and date controls. */
	children: ReactNode;
	/** Active chips, shown on their own wrapping row. */
	chips?: ReactNode;
	/** Whether the clear action is available. @default false */
	active?: boolean;
	/** Requests clearing application-owned filters. */
	onClear?: () => void;
	/** Clear action text. @default "Clear filters" */
	clearLabel?: string;
	/** Additional root classes. */
	className?: string;
}

/** Layout only; URL serialization, query execution, and date presets belong to the caller. */
export function FilterBar({
	label,
	children,
	chips,
	active = false,
	onClear,
	clearLabel = "Clear filters",
	className,
}: FilterBarProps) {
	return (
		<div
			role="group"
			aria-label={label}
			className={cn(BASALT_UI_CLASS, "min-w-0 space-y-basalt-space-lg", className)}
		>
			<div className="flex flex-wrap items-end gap-basalt-space-lg [&>*]:min-w-0">
				{children}
				{active && onClear && (
					<Button variant="ghost" onClick={onClear}>
						{clearLabel}
					</Button>
				)}
			</div>
			{chips != null && (
				<div className="flex flex-wrap items-center gap-basalt-space-lg">{chips}</div>
			)}
		</div>
	);
}

export interface FilterChipProps {
	/** Filter dimension, e.g. Status. */
	label: string;
	/** Display value. */
	value: ReactNode;
	/** Requests removal from the application's filter state. */
	onRemove: () => void;
	/** Full accessible removal label; defaults to Remove plus the dimension label. */
	removeLabel?: string;
	/** Disable removal. @default false */
	disabled?: boolean;
	/** Additional root classes. */
	className?: string;
}

export function FilterChip({
	label,
	value,
	onRemove,
	removeLabel,
	disabled = false,
	className,
}: FilterChipProps) {
	return (
		<span
			className={cn(
				BASALT_UI_CLASS,
				"inline-flex max-w-full items-center rounded-basalt-full border border-basalt-border basalt-hairline-border bg-basalt-selected basalt-inline basalt-capsule",
				className,
			)}
		>
			<span className="min-w-0 break-words">
				<span className="text-basalt-muted-foreground">{label}: </span>
				{value}
			</span>
			<button
				type="button"
				data-slot="capsule-action"
				disabled={disabled}
				aria-label={removeLabel ?? `Remove ${label}`}
				onClick={onRemove}
				className="basalt-touch-target basalt-focus basalt-focus-inset inline-flex size-basalt-4 shrink-0 items-center justify-center rounded-basalt-full text-current opacity-70 transition-colors basalt-motion hover:bg-basalt-hover hover:opacity-100 disabled:pointer-events-none disabled:opacity-40"
			>
				<X className="size-basalt-icon-sm" aria-hidden="true" />
			</button>
		</span>
	);
}
