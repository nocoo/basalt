import * as LabelPrimitive from "@radix-ui/react-label";
import * as React from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { Info } from "../utils/internal-icons";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export type LabelProps = React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & {
	/**
	 * Show gray (optional) after the label.
	 * @default false
	 */
	showOptional?: boolean;
	/** Info icon with hover text. */
	tooltip?: React.ReactNode;
};

export const Label = React.forwardRef<React.ElementRef<typeof LabelPrimitive.Root>, LabelProps>(
	({ className, children, showOptional = false, tooltip, ...props }, ref) => {
		const [tooltipOpen, setTooltipOpen] = React.useState(false);
		const wasOpenOnPointerDownRef = React.useRef<boolean | null>(null);
		const labelNode = (
			<LabelPrimitive.Root
				ref={ref}
				className={cn(
					BASALT_UI_CLASS,
					"inline-flex items-center gap-basalt-space-sm text-basalt-base font-medium leading-basalt-tight text-basalt-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
					className,
				)}
				{...props}
			>
				{children}
				{showOptional ? (
					<span className="font-normal text-basalt-muted-foreground">(optional)</span>
				) : null}
			</LabelPrimitive.Root>
		);
		if (!tooltip) {
			return labelNode;
		}
		return (
			<span className={cn(BASALT_UI_CLASS, "inline-flex items-center gap-basalt-space-sm")}>
				{labelNode}
				<TooltipProvider>
					<Tooltip open={tooltipOpen} onOpenChange={setTooltipOpen}>
						<TooltipTrigger asChild>
							<button
								type="button"
								aria-label="More information"
								onPointerDown={() => {
									wasOpenOnPointerDownRef.current = tooltipOpen;
								}}
								onBlur={() => {
									wasOpenOnPointerDownRef.current = null;
								}}
								onClick={(event) => {
									event.preventDefault();
									const next =
										wasOpenOnPointerDownRef.current === null
											? !tooltipOpen
											: !wasOpenOnPointerDownRef.current;
									wasOpenOnPointerDownRef.current = null;
									setTooltipOpen(next);
								}}
								className="basalt-focus basalt-touch-target inline-flex size-basalt-icon-lg shrink-0 items-center justify-center rounded-basalt-xs text-basalt-muted-foreground hover:text-basalt-foreground"
							>
								<Info className="size-basalt-icon" aria-hidden="true" />
							</button>
						</TooltipTrigger>
						<TooltipContent>{tooltip}</TooltipContent>
					</Tooltip>
				</TooltipProvider>
			</span>
		);
	},
);
Label.displayName = LabelPrimitive.Root.displayName;
