import * as React from "react";
import { cn } from "../utils/cn";
import { controlSurfaceClass } from "../utils/control-surface";
import { Eye, EyeOff } from "../utils/internal-icons";
import { Button } from "./button";
import { Input, type InputSize } from "./input";

export type SensitiveInputProps = Omit<React.ComponentProps<"input">, "type" | "size"> & {
	/**
	 * Accessible label for the reveal action.
	 */
	revealLabel: string;
	/**
	 * Accessible label for the hide action.
	 */
	hideLabel: string;
	/**
	 * The visual size of the field.
	 * @default "md"
	 */
	size?: InputSize;
	/**
	 * Ignore password managers on this field.
	 * @default false
	 */
	passwordManagerIgnore?: boolean;
};

export const SensitiveInput = React.forwardRef<HTMLInputElement, SensitiveInputProps>(
	(
		{
			id,
			className,
			revealLabel,
			hideLabel,
			disabled,
			size = "md",
			passwordManagerIgnore = false,
			...props
		},
		ref,
	) => {
		const [revealed, setRevealed] = React.useState(false);
		const generatedId = React.useId();
		const inputId = id ?? generatedId;
		return (
			<div
				className={controlSurfaceClass(
					cn(
						"basalt-focus-group basalt-field-focus flex has-[input[aria-invalid=true]]:border-basalt-danger-solid",
						size === "sm" && "rounded-basalt-sm",
					),
				)}
			>
				<Input
					ref={ref}
					id={inputId}
					type={revealed ? "text" : "password"}
					size={size}
					passwordManagerIgnore={passwordManagerIgnore}
					className={cn(
						"basalt-action-inset min-w-0 flex-1 border-0 bg-transparent shadow-none",
						className,
					)}
					disabled={disabled}
					{...props}
				/>
				<Button
					type="button"
					variant="ghost"
					size={size === "md" ? "icon" : size}
					className="basalt-action-icon basalt-action-inset shrink-0"
					aria-label={revealed ? hideLabel : revealLabel}
					aria-controls={inputId}
					disabled={disabled}
					onClick={() => setRevealed((value) => !value)}
				>
					{revealed ? (
						<EyeOff className="h-basalt-4 w-basalt-4" aria-hidden="true" />
					) : (
						<Eye className="h-basalt-4 w-basalt-4" aria-hidden="true" />
					)}
				</Button>
			</div>
		);
	},
);
SensitiveInput.displayName = "SensitiveInput";
