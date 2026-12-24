import * as React from "react";
import { cn } from "../utils/cn";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

export interface SegmentControlOption {
	/** The value selected when this segment is activated. */
	value: string;
	/** The visible label for the segment. */
	label: React.ReactNode;
	/** Disable only this segment. */
	disabled?: boolean;
}

export interface SegmentControlAllOption {
	/** The value representing the unfiltered selection. */
	value: string;
	/** The visible label for the leading segment. */
	label?: React.ReactNode;
	/** Disable only the leading segment. */
	disabled?: boolean;
}

export interface SegmentControlProps extends Omit<
	React.HTMLAttributes<HTMLFieldSetElement>,
	"children" | "onChange" | "defaultValue"
> {
	/** The currently selected value. */
	value?: string;
	/** Uncontrolled initial selected value. */
	defaultValue?: string;
	/** Called when the user selects a different segment. */
	onValueChange?: (value: string) => void;
	/** Optional visible legend that names the control. Hidden when omitted. */
	legend?: React.ReactNode;
	/** The selectable segments shown after the optional All segment. */
	options: readonly SegmentControlOption[];
	/** Add a leading unfiltered segment, labelled All by default. */
	allOption?: SegmentControlAllOption;
	/**
	 * Disable every segment.
	 * @default false
	 */
	disabled?: boolean;
}

export const SegmentControl = React.forwardRef<HTMLFieldSetElement, SegmentControlProps>(
	(
		{
			allOption,
			"aria-label": ariaLabel,
			"aria-labelledby": ariaLabelledBy,
			className,
			defaultValue,
			disabled = false,
			legend,
			onValueChange,
			options,
			value,
			...props
		},
		ref,
	) => {
		const legendId = React.useId();
		const hasLegend = legend !== undefined && legend !== null && legend !== false && legend !== "";
		const items: readonly SegmentControlOption[] = allOption
			? [{ ...allOption, label: allOption.label ?? "All" }, ...options]
			: options;
		const [internalValue, setInternalValue] = React.useState(
			defaultValue ?? allOption?.value ?? options[0]?.value ?? "",
		);
		const currentValue = value ?? internalValue;

		return (
			<fieldset
				ref={ref}
				data-slot="segment-control"
				disabled={disabled}
				aria-label={hasLegend ? undefined : ariaLabel}
				aria-labelledby={hasLegend ? legendId : ariaLabelledBy}
				className={cn("basalt-ui min-w-0 border-0 p-0", className)}
				{...props}
			>
				{hasLegend ? (
					<legend
						id={legendId}
						className="mb-basalt-space-lg block text-basalt-sm font-medium text-basalt-muted-foreground"
					>
						{legend}
					</legend>
				) : null}
				<div
					data-slot="segment-control-viewport"
					className="basalt-scroll-fade-x -m-basalt-space-sm max-w-[calc(100%+2*var(--basalt-space-sm))] scroll-p-basalt-space-sm overflow-x-auto p-basalt-space-sm"
				>
					<ToggleGroup
						type="single"
						value={currentValue}
						disabled={disabled}
						onValueChange={(nextValue) => {
							if (nextValue) {
								if (value === undefined) {
									setInternalValue(nextValue);
								}
								onValueChange?.(nextValue);
							}
						}}
						aria-label={hasLegend ? undefined : ariaLabel}
						aria-labelledby={hasLegend ? legendId : ariaLabelledBy}
						className="w-max"
					>
						{items.map((item) => (
							<ToggleGroupItem key={item.value} value={item.value} disabled={item.disabled}>
								{item.label}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
				</div>
			</fieldset>
		);
	},
);
SegmentControl.displayName = "SegmentControl";
