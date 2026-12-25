import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { type AriaAttributes, type ReactNode, useState } from "react";
import { cn } from "../utils/cn";
import { SELECT_TRIGGER_CHEVRON_CLASS, selectTriggerClass } from "../utils/control-surface";
import { Check, ChevronDown, Search } from "../utils/internal-icons";
import { FOCUS_RING } from "../utils/overlay";
import { InputGroup } from "./input-group";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface IconPickerOption {
	/** Stable application-owned identifier. */
	value: string;
	/** Visible selection text and accessible icon name. */
	label: string;
	/** Caller-rendered icon, from a deliberately small subset. */
	icon: ReactNode;
	/** Exclude this option from selection and keyboard navigation. */
	disabled?: boolean;
}
export interface IconPickerProps {
	/** Accessible picker name. */
	label: string;
	/** Caller-supplied icon subset; the library never imports an icon catalog. */
	options: readonly IconPickerOption[];
	/** Controlled icon identifier. */
	value?: string;
	/** Initial uncontrolled icon identifier. */
	defaultValue?: string;
	/** Selection request. */
	onValueChange?: (value: string) => void;
	/** Disable selection. @default false */
	disabled?: boolean;
	/** Empty selection prompt. @default "Choose icon" */
	placeholder?: string;
	/** Search placeholder. @default "Search icons…" */
	searchPlaceholder?: string;
	/** Empty-search text. @default "No icons found." */
	emptyLabel?: string;
	/** Forwarded to the trigger so Field and Label can own it. */
	id?: string;
	/** Forwarded to the trigger; Field sets it while the value is invalid. */
	"aria-invalid"?: AriaAttributes["aria-invalid"];
	/** Forwarded to the trigger; Field points it at the hint or error. */
	"aria-describedby"?: string;
	/** Additional root classes. */
	className?: string;
}
export function IconPicker({
	label,
	options,
	value,
	defaultValue = "",
	onValueChange,
	disabled = false,
	placeholder = "Choose icon",
	searchPlaceholder = "Search icons…",
	emptyLabel = "No icons found.",
	id,
	"aria-invalid": ariaInvalid,
	"aria-describedby": describedBy,
	className,
}: IconPickerProps) {
	const [localValue, setLocalValue] = useState(defaultValue);
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const selected = value ?? localValue;
	const option = options.find((option) => option.value === selected);
	const matches = options.filter((option) =>
		option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
	);
	return (
		<Popover
			open={open && !disabled}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) setQuery("");
			}}
		>
			<PopoverTrigger asChild>
				<button
					type="button"
					disabled={disabled}
					data-state={open && !disabled ? "open" : "closed"}
					id={id}
					aria-invalid={ariaInvalid}
					aria-describedby={describedBy}
					aria-label={`${label}: ${option?.label ?? placeholder}`}
					className={selectTriggerClass({ className: cn("w-auto max-w-full", className) })}
				>
					{option ? (
						<span
							aria-hidden="true"
							className="inline-flex size-basalt-icon-lg shrink-0 items-center justify-center [&>svg]:size-full"
						>
							{option.icon}
						</span>
					) : null}
					<span className={cn("truncate", !option && "text-basalt-muted-foreground")}>
						{option?.label ?? placeholder}
					</span>
					<ChevronDown aria-hidden="true" className={SELECT_TRIGGER_CHEVRON_CLASS} />
				</button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				arrow={false}
				className="flex w-basalt-80 max-w-[calc(100vw-2rem)] flex-col gap-basalt-space-lg p-basalt-card-sm"
				aria-label={label}
			>
				<InputGroup className="rounded-basalt-sm [&>:first-child]:rounded-l-basalt-sm [&>:last-child]:rounded-r-basalt-sm">
					<InputGroup.Addon>
						<Search aria-hidden="true" />
					</InputGroup.Addon>
					<InputGroup.Input
						aria-label={`${label}: search`}
						value={query}
						placeholder={searchPlaceholder}
						onChange={(event) => setQuery(event.target.value)}
					/>
				</InputGroup>
				{matches.length > 0 ? (
					<ToggleGroupPrimitive.Root
						type="single"
						aria-label={label}
						value={selected}
						className="-m-basalt-space-sm grid max-h-basalt-64 grid-cols-2 gap-basalt-space-sm overflow-y-auto p-basalt-space-sm"
						onValueChange={(next) => {
							if (!next) return;
							if (value === undefined) setLocalValue(next);
							onValueChange?.(next);
							setOpen(false);
							setQuery("");
						}}
					>
						{matches.map((item) => (
							<ToggleGroupPrimitive.Item
								key={item.value}
								value={item.value}
								disabled={item.disabled}
								aria-label={item.label}
								title={item.label}
								className={cn(
									// Accent choice grid: selection is the documented primary fill and its
									// contrast-corrected foreground, never a control fill plus a frame.
									"group flex min-h-basalt-control min-w-0 cursor-pointer items-center gap-basalt-space-lg rounded-basalt-sm px-basalt-space-lg py-basalt-space-md text-start text-basalt-foreground transition-colors basalt-motion data-[state=off]:enabled:hover:bg-basalt-hover data-[state=on]:bg-basalt-primary data-[state=on]:text-basalt-primary-foreground disabled:cursor-not-allowed disabled:opacity-40",
									FOCUS_RING,
								)}
							>
								<span
									aria-hidden="true"
									className="inline-flex size-basalt-icon-lg shrink-0 items-center justify-center [&>svg]:size-full"
								>
									{item.icon}
								</span>
								<span className="min-w-0 flex-1 truncate text-basalt-md font-medium">
									{item.label}
								</span>
								<Check
									aria-hidden="true"
									className="size-basalt-icon shrink-0 opacity-0 transition-opacity basalt-motion group-data-[state=on]:opacity-100"
								/>
							</ToggleGroupPrimitive.Item>
						))}
					</ToggleGroupPrimitive.Root>
				) : (
					<p
						role="status"
						className="py-basalt-space-lg text-center text-basalt-sm text-basalt-muted-foreground"
					>
						{emptyLabel}
					</p>
				)}
			</PopoverContent>
		</Popover>
	);
}
