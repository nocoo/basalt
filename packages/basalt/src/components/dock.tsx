import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { OVERLAY_LAYER, OVERLAY_MOTION } from "../utils/overlay";
import { dialogOverlayClass } from "./dialog";

const FOCUSABLE =
	'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function tabbables(root: HTMLElement | null) {
	if (!root) {
		return [];
	}
	return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((node) => {
		if (node.closest("[inert], [hidden]")) {
			return false;
		}
		if (node.tabIndex < 0) {
			return false;
		}
		if (window.getComputedStyle(node).visibility === "hidden") {
			return false;
		}
		for (let current: HTMLElement | null = node; current; current = current.parentElement) {
			if (window.getComputedStyle(current).display === "none") {
				return false;
			}
		}
		return true;
	});
}

export type DockMode = "overlay" | "push";

export interface DockProps {
	/**
	 * Whether the dock occupies its width.
	 */
	open: boolean;
	/**
	 * `push` shrinks the main column. `overlay` covers the local region with a non-modal scrim.
	 * @default "push"
	 */
	mode?: DockMode;
	/**
	 * Width when open.
	 * @default "clamp(300px, 32.5vw, 546px)"
	 */
	width?: string;
	/**
	 * Overlay scrim click. Ignored in push mode.
	 */
	onDismiss?: () => void;
	/**
	 * Overlay scrim accessible name.
	 * @default "Dismiss"
	 */
	dismissLabel?: string;
	/**
	 * Accessible name.
	 */
	"aria-label": string;
	className?: string;
	children: ReactNode;
}

export interface DockBodyProps {
	className?: string;
	children: ReactNode;
}

export function DockBody({ className, children }: DockBodyProps) {
	return (
		<div
			className={cn(
				"flex min-h-0 flex-1 flex-col gap-basalt-space-lg overflow-y-auto overscroll-y-contain px-basalt-space-lg py-basalt-space-lg",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function Dock({
	open,
	mode = "push",
	width = "clamp(300px, 32.5vw, 546px)",
	onDismiss,
	dismissLabel = "Dismiss",
	className,
	children,
	"aria-label": ariaLabel,
}: DockProps) {
	const overlay = mode === "overlay";
	const panelRef = useRef<HTMLElement | null>(null);
	const setPanel = (node: HTMLElement | null) => {
		panelRef.current = node;
	};
	const wasOpen = useRef(!overlay && open);
	const previousFocus = useRef<HTMLElement | null>(null);

	useEffect(() => {
		if (open) {
			if (wasOpen.current) {
				return;
			}
			previousFocus.current =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			const timer = window.setTimeout(() => {
				const root = panelRef.current;
				const nodes = tabbables(root);
				(nodes[0] ?? root)?.focus();
				wasOpen.current = true;
			}, 0);
			return () => window.clearTimeout(timer);
		}
		if (wasOpen.current) {
			previousFocus.current?.focus?.();
			previousFocus.current = null;
			wasOpen.current = false;
		}
	}, [open]);

	useEffect(() => {
		if (!overlay || !open) {
			return;
		}
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				if (event.defaultPrevented || !onDismiss) {
					return;
				}
				event.preventDefault();
				onDismiss();
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [overlay, open, onDismiss]);
	const panelClass = cn(
		"max-w-full overflow-hidden bg-basalt-background basalt-motion duration-basalt-normal ease-basalt",
		overlay
			? cn(
					"absolute top-0 end-0 h-full transition-[translate]",
					open ? "translate-x-0" : "translate-x-full rtl:-translate-x-full",
					OVERLAY_LAYER,
				)
			: "sticky top-0 h-dvh shrink-0 transition-[width]",
		OVERLAY_MOTION,
		className,
	);
	const panelStyle = overlay ? { width } : { width: open ? width : 0 };
	const inner = (
		<div
			data-basalt-surface-root={overlay ? "" : undefined}
			data-basalt-floating={overlay ? "" : undefined}
			className={cn(
				"flex h-full max-w-full flex-col ring-1 ring-basalt-border/40",
				overlay ? "w-full shadow-basalt-modal" : "bg-basalt-card shadow-basalt-floating",
			)}
			style={overlay ? undefined : { width }}
		>
			{children}
		</div>
	);

	if (!overlay) {
		return (
			<aside
				ref={setPanel}
				className={cn(BASALT_UI_CLASS, panelClass)}
				style={panelStyle}
				aria-label={ariaLabel}
				aria-hidden={!open}
				inert={!open || undefined}
				tabIndex={open ? -1 : undefined}
			>
				{inner}
			</aside>
		);
	}

	return (
		<div
			className={cn(
				"absolute inset-0 overflow-hidden",
				OVERLAY_LAYER,
				!open && "pointer-events-none",
			)}
		>
			{onDismiss ? (
				<button
					type="button"
					data-slot="dock-scrim"
					tabIndex={-1}
					aria-label={dismissLabel}
					aria-hidden="true"
					data-state={open ? "open" : "closed"}
					className={cn(dialogOverlayClass("absolute"), !open && "opacity-0")}
					onClick={open ? onDismiss : undefined}
				/>
			) : (
				<div
					data-slot="dock-scrim"
					aria-hidden="true"
					data-state={open ? "open" : "closed"}
					className={cn(dialogOverlayClass("absolute"), !open && "opacity-0")}
				/>
			)}
			<div
				ref={setPanel}
				role="region"
				aria-label={ariaLabel}
				className={cn(BASALT_UI_CLASS, panelClass)}
				style={panelStyle}
				aria-hidden={!open}
				inert={!open || undefined}
				tabIndex={open ? -1 : undefined}
			>
				{inner}
			</div>
		</div>
	);
}
