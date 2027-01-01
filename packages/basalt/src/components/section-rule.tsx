import { type HTMLAttributes, type ReactNode, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { Info } from "../utils/internal-icons";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export type SectionRuleProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
	/** Compact label with a rule, or a reading-focused section heading. @default "label" */
	variant?: "label" | "heading";
	/** Section heading; the label variant includes a trailing rule. */
	title: ReactNode;
	/** Info tooltip beside the title. */
	hint?: ReactNode;
	/** Actions aligned to the end of the heading row. */
	actions?: ReactNode;
};

export function SectionRule({
	title,
	hint,
	actions,
	className,
	children,
	variant = "label",
	...props
}: SectionRuleProps) {
	const [hintOpen, setHintOpen] = useState(false);
	const wasOpenOnPointerDownRef = useRef<boolean | null>(null);
	const hintLabel =
		typeof title === "string" && title.trim()
			? `More information about ${title.trim()}`
			: "More information";
	return (
		<section
			data-slot="section-rule"
			className={cn(
				BASALT_UI_CLASS,
				"flex flex-col",
				variant === "heading" ? "gap-basalt-layout" : "gap-basalt-layout-sm",
				className,
			)}
			{...props}
		>
			<div className="flex flex-wrap items-center gap-basalt-layout-sm">
				<div className="flex min-w-0 max-w-full items-center gap-basalt-space-sm">
					<h2
						className={
							variant === "heading"
								? "font-basalt-display text-basalt-xl font-semibold text-basalt-foreground [overflow-wrap:anywhere]"
								: "text-basalt-sm font-medium tracking-wider text-basalt-muted-foreground uppercase"
						}
					>
						{title}
					</h2>
					{hint ? (
						<TooltipProvider>
							<Tooltip open={hintOpen} onOpenChange={setHintOpen}>
								<TooltipTrigger asChild>
									<button
										type="button"
										aria-label={hintLabel}
										onPointerDown={() => {
											wasOpenOnPointerDownRef.current = hintOpen;
										}}
										onBlur={() => {
											wasOpenOnPointerDownRef.current = null;
										}}
										onClick={(event) => {
											event.preventDefault();
											const next =
												wasOpenOnPointerDownRef.current === null
													? !hintOpen
													: !wasOpenOnPointerDownRef.current;
											wasOpenOnPointerDownRef.current = null;
											setHintOpen(next);
										}}
										className="basalt-focus basalt-touch-target inline-flex size-basalt-icon-lg shrink-0 items-center justify-center rounded-basalt-xs text-basalt-muted-foreground hover:text-basalt-foreground"
									>
										<Info className="size-basalt-icon" aria-hidden="true" />
									</button>
								</TooltipTrigger>
								<TooltipContent>{hint}</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					) : null}
				</div>
				{variant === "label" ? (
					<div
						className="h-px min-w-basalt-4 flex-1 border-t border-dashed border-basalt-border"
						aria-hidden="true"
					/>
				) : null}
				{actions ? (
					<div className="ml-auto flex min-w-0 max-w-full shrink-0 flex-wrap items-center justify-end gap-basalt-space-lg">
						{actions}
					</div>
				) : null}
			</div>
			{children}
		</section>
	);
}
