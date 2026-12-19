import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import {
	type AnchorHTMLAttributes,
	type ButtonHTMLAttributes,
	createContext,
	type HTMLAttributes,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	type RefObject,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import {
	ArrowUpRight,
	ChevronsUpDown,
	ChevronUp,
	Loader2,
	LogOut,
	PanelLeft,
	Search,
} from "../utils/internal-icons";
import { NAV_ITEM_CLASS, NAV_LIST_CLASS, NAV_ROW_CLASS } from "../utils/navigation";
import { FOCUS_INSET, OVERLAY_LAYER, OVERLAY_MOTION } from "../utils/overlay";
import { createPreferenceStore } from "../utils/preference-store";
import { useHoverHighlight } from "../utils/use-hover-highlight";
import { Badge, type BadgeTone, type BadgeVariant } from "./badge";
import { Button, type ButtonProps, LinkButton } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Dialog, DialogOverlay, DialogPortal } from "./dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";
import { Kbd } from "./kbd";
import { Link } from "./link";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	type SheetProps,
	SheetTitle,
} from "./sheet";
import { Skeleton } from "./skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

export type SidebarSide = "left" | "right";
export type SidebarDotTone = "neutral" | "info" | "success" | "warning" | "danger";
export type SidebarDot = boolean | SidebarDotTone;
export type SidebarItemVariant = "default" | "primary";
export type SidebarCountTone = "neutral" | "attention";
export type SidebarActionVariant = "primary" | "secondary" | "outline" | "dashed";

export interface SidebarContextValue {
	/**
	 * Whether the sidebar is currently collapsed.
	 */
	collapsed: boolean;
	/**
	 * Whether the sidebar is effectively rendered as a collapsed icon rail (`collapsed && !(peek && peeking)`).
	 */
	railCollapsed: boolean;
	/**
	 * Callback to update the collapsed state.
	 */
	setCollapsed: (next: boolean) => void;
	/**
	 * Which edge the sidebar occupies.
	 */
	side: SidebarSide;
	/**
	 * Whether the sidebar is currently displaying a loading skeleton.
	 */
	loading: boolean;
	/**
	 * Whether the sidebar rail expands on pointer hover.
	 */
	peek: boolean;
	/**
	 * Whether the sidebar is actively hovering in peek preview mode.
	 */
	peeking: boolean;
	/**
	 * Callback to update the peek preview state.
	 */
	setPeeking: (next: boolean) => void;
	/**
	 * Whether the sidebar is rendering as a modal overlay drawer instead of in-flow layout chrome.
	 */
	overlay: boolean;
	/**
	 * Current expanded width in pixels, clamped between 180 and 400.
	 */
	width: number;
	/**
	 * Callback to update the sidebar width. Value is clamped between 180 and 400 pixels.
	 */
	setWidth: (next: number) => void;
	/**
	 * Reference to the last active element that held focus before opening the sidebar drawer.
	 */
	lastFocusRef: RefObject<HTMLElement | null>;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

function isRailCollapsed(context: SidebarContextValue | null): boolean {
	return Boolean(context?.collapsed && !(context.peek && context.peeking));
}

function getTooltipSide(context: SidebarContextValue | null): "left" | "right" {
	return context?.side === "right" ? "left" : "right";
}

const DOT_TONE_CLASS: Record<SidebarDotTone, string> = {
	neutral: "bg-basalt-muted-foreground",
	info: "bg-basalt-info-solid",
	success: "bg-basalt-success-solid",
	warning: "bg-basalt-warning-solid",
	danger: "bg-basalt-danger-solid",
};

function resolveDotTone(dot: SidebarDot | undefined): SidebarDotTone | null {
	if (!dot) return null;
	return dot === true ? "info" : dot;
}

function SidebarStatusDot({
	dot,
	corner = false,
	className,
}: {
	dot: SidebarDot | undefined;
	corner?: boolean;
	className?: string;
}) {
	const tone = resolveDotTone(dot);
	if (!tone) return null;
	return (
		<span
			data-slot="sidebar-status-dot"
			data-tone={tone}
			aria-hidden="true"
			className={cn(
				"shrink-0 rounded-basalt-full",
				DOT_TONE_CLASS[tone],
				corner
					? "pointer-events-none absolute top-basalt-space-sm right-basalt-space-sm size-basalt-1_5 ring-2 ring-basalt-background"
					: "size-basalt-1_5",
				className,
			)}
		/>
	);
}

/**
 * Accesses the sidebar context value. Must be used within a `SidebarProvider`; throws an error if called outside.
 * Returns the active sidebar state and control callbacks.
 */
export function useSidebar(): SidebarContextValue {
	const context = useContext(SidebarContext);
	if (!context) {
		throw new Error("useSidebar must be used within SidebarProvider");
	}
	return context;
}

type StoredCollapsed = "true" | "false" | "1" | "0";

function isStoredCollapsed(value: unknown): value is StoredCollapsed {
	return value === "true" || value === "false" || value === "1" || value === "0";
}

function normalizeStoredCollapsed(value: StoredCollapsed): StoredCollapsed {
	return value === "true" || value === "1" ? "true" : "false";
}

export type SidebarProviderProps = {
	/**
	 * The controlled collapsed state.
	 */
	collapsed?: boolean;
	/**
	 * The uncontrolled initial collapsed state.
	 * @default false
	 */
	defaultCollapsed?: boolean;
	/**
	 * Called when the collapsed state changes.
	 */
	onCollapsedChange?: (collapsed: boolean) => void;
	/**
	 * Optional `localStorage` key to persist the uncontrolled collapsed state safely across reloads and tabs.
	 * SSR-safe: hydrates to `defaultCollapsed` on the server before reading storage on the client.
	 */
	storageKey?: string;
	/**
	 * Which edge the sidebar occupies.
	 * @default left
	 */
	side?: SidebarSide;
	/**
	 * Replace the nav with a loading skeleton.
	 * @default false
	 */
	loading?: boolean;
	/**
	 * Expand the collapsed rail on hover.
	 * @default false
	 */
	peek?: boolean;
	/**
	 * Render as an overlay instead of in-flow chrome.
	 * @default false
	 */
	overlay?: boolean;
	/**
	 * Initial expanded width in pixels, clamped between 180 and 400.
	 * @default {@link SIDEBAR_DEFAULT_WIDTH_PX}
	 */
	defaultWidth?: number;
	/**
	 * Sidebar chrome and page content.
	 */
	children: ReactNode;
};

export function SidebarProvider({
	collapsed,
	defaultCollapsed = false,
	onCollapsedChange,
	storageKey,
	side = "left",
	loading = false,
	peek = false,
	overlay = false,
	defaultWidth = SIDEBAR_DEFAULT_WIDTH_PX,
	children,
}: SidebarProviderProps) {
	const persist = Boolean(storageKey);
	const defaultStored: StoredCollapsed = defaultCollapsed ? "true" : "false";
	const [store] = useState(() =>
		createPreferenceStore<StoredCollapsed>({
			storageKey: storageKey ?? "",
			defaultValue: defaultStored,
			persist,
			isValid: isStoredCollapsed,
			normalize: normalizeStoredCollapsed,
			eventName: "basalt:sidebar-collapsed-change",
		}),
	);
	useEffect(() => {
		store.updateConfig({
			storageKey: storageKey ?? "",
			defaultValue: defaultStored,
			persist,
		});
	}, [store, storageKey, defaultStored, persist]);
	const getServerSnapshot = useCallback(() => defaultStored, [defaultStored]);
	const stored = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
	const [width, setWidthState] = useState(() => clampSidebarWidth(defaultWidth));
	const setWidth = useCallback((next: number) => {
		setWidthState(clampSidebarWidth(next));
	}, []);
	const [peeking, setPeeking] = useState(false);
	const lastFocusRef = useRef<HTMLElement | null>(null);
	const resolved = collapsed ?? stored === "true";
	const railCollapsed = resolved && !(peek && peeking);
	const prevCollapsed = useRef(resolved);
	const prevOverlay = useRef(overlay);
	useLayoutEffect(() => {
		if (
			overlay &&
			!resolved &&
			(prevCollapsed.current || !prevOverlay.current) &&
			document.activeElement instanceof HTMLElement
		) {
			lastFocusRef.current = document.activeElement;
		}
		prevCollapsed.current = resolved;
		prevOverlay.current = overlay;
	});
	const setCollapsed = useCallback(
		(next: boolean) => {
			if (!next && document.activeElement instanceof HTMLElement) {
				lastFocusRef.current = document.activeElement;
			}
			if (collapsed === undefined) {
				store.setValue(next ? "true" : "false");
			}
			onCollapsedChange?.(next);
		},
		[collapsed, onCollapsedChange, store],
	);
	return (
		<SidebarContext.Provider
			value={{
				collapsed: resolved,
				railCollapsed,
				setCollapsed,
				side,
				loading,
				peek,
				peeking,
				setPeeking,
				overlay,
				width,
				setWidth,
				lastFocusRef,
			}}
		>
			{children}
		</SidebarContext.Provider>
	);
}

export type SidebarProps = HTMLAttributes<HTMLElement> & {
	/**
	 * Collapse the rail when no provider is present.
	 * @default false
	 */
	collapsed?: boolean;
	/**
	 * Show the resize handle for an expanded provider-backed sidebar.
	 * @default true
	 */
	resizable?: boolean;
};

function clampSidebarWidth(next: number) {
	return Math.min(400, Math.max(180, next));
}

/**
 * Default expanded sidebar width in pixels. Matches `--basalt-size-sidebar-width` (15rem at a 16px root).
 */
export const SIDEBAR_DEFAULT_WIDTH_PX = 240;

function SidebarResize({
	side,
	width,
	onWidth,
}: {
	side: SidebarSide;
	width: number;
	onWidth: (next: number) => void;
}) {
	const [resizing, setResizing] = useState(false);
	const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		setResizing(true);
		const startX = event.clientX;
		const startWidth = width;
		const target = event.currentTarget;
		const onMove = (move: PointerEvent) => {
			const delta = side === "right" ? startX - move.clientX : move.clientX - startX;
			onWidth(clampSidebarWidth(startWidth + delta));
		};
		const onUp = () => {
			setResizing(false);
			target.removeEventListener("pointermove", onMove);
			target.removeEventListener("pointerup", onUp);
			target.removeEventListener("pointercancel", onUp);
		};
		target.addEventListener("pointermove", onMove);
		target.addEventListener("pointerup", onUp);
		target.addEventListener("pointercancel", onUp);
	};
	return (
		<div
			role="separator"
			data-slot="sidebar-resize"
			data-resizing={resizing ? "" : undefined}
			aria-orientation="vertical"
			aria-valuenow={width}
			aria-valuemin={180}
			aria-valuemax={400}
			aria-label="Resize sidebar"
			tabIndex={0}
			className={cn(
				"absolute top-0 h-full w-basalt-1 cursor-col-resize bg-transparent",
				side === "right" ? "left-0" : "right-0",
			)}
			onPointerDown={onPointerDown}
			onKeyDown={(event) => {
				if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
					return;
				}
				event.preventDefault();
				const dir = event.key === "ArrowRight" ? 1 : -1;
				const delta = side === "right" ? -dir * 8 : dir * 8;
				onWidth(clampSidebarWidth(width + delta));
			}}
		/>
	);
}

function useNavOverflow(rootRef: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const nav = root.querySelector<HTMLElement>('[data-slot="sidebar-nav"]');
		if (!nav) {
			root.removeAttribute("data-nav-overflow");
			return;
		}
		const update = () => {
			const hasMoreBelow =
				nav.scrollHeight > nav.clientHeight + 1 &&
				nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1;
			if (hasMoreBelow) {
				root.setAttribute("data-nav-overflow", "");
			} else {
				root.removeAttribute("data-nav-overflow");
			}
		};
		update();
		nav.addEventListener("scroll", update, { passive: true });
		const resizeObserver =
			typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
		resizeObserver?.observe(nav);
		const mutationObserver =
			typeof MutationObserver !== "undefined" ? new MutationObserver(update) : null;
		mutationObserver?.observe(nav, { childList: true, subtree: true });
		return () => {
			nav.removeEventListener("scroll", update);
			resizeObserver?.disconnect();
			mutationObserver?.disconnect();
			root.removeAttribute("data-nav-overflow");
		};
	});
}

export function Sidebar({
	collapsed: collapsedProp,
	resizable = true,
	className,
	children,
	onMouseEnter,
	onMouseLeave,
	style,
	...props
}: SidebarProps) {
	const context = useContext(SidebarContext);
	const asideRef = useRef<HTMLElement | null>(null);
	const overlayRef = useRef<HTMLDivElement | null>(null);
	const collapsed = context ? isRailCollapsed(context) : (collapsedProp ?? false);
	const side = context?.side ?? "left";
	const overlay = context?.overlay ?? false;
	const width = context?.width ?? SIDEBAR_DEFAULT_WIDTH_PX;
	useNavOverflow(overlay && context ? overlayRef : asideRef);
	const body = context?.loading ? (
		<div
			className="flex flex-col gap-basalt-space-lg px-basalt-layout-lg py-basalt-space-lg"
			role="status"
			aria-live="polite"
		>
			<Skeleton />
			<Skeleton />
			<Skeleton />
		</div>
	) : (
		children
	);
	const resize =
		context && resizable && !collapsed ? (
			<SidebarResize side={side} width={context.width} onWidth={context.setWidth} />
		) : null;
	const frameClass = cn(
		BASALT_UI_CLASS,
		"relative flex shrink-0 flex-col bg-basalt-background text-basalt-md text-basalt-foreground",
		OVERLAY_MOTION,
		className,
	);
	if (overlay && context) {
		return (
			<Dialog open={!context.collapsed} onOpenChange={(open) => context.setCollapsed(!open)}>
				<DialogPortal>
					<DialogOverlay />
					<DialogPrimitive.Content
						data-basalt-sidebar=""
						aria-label="Sidebar"
						data-overlay=""
						data-side={side}
						aria-busy={context.loading || undefined}
						onMouseEnter={onMouseEnter}
						onMouseLeave={onMouseLeave}
						ref={(node) => {
							overlayRef.current = node;
							if (
								node &&
								document.activeElement instanceof HTMLElement &&
								!node.contains(document.activeElement)
							) {
								context.lastFocusRef.current = document.activeElement;
							}
						}}
						onOpenAutoFocus={(event) => {
							const from = "relatedTarget" in event ? event.relatedTarget : null;
							if (from instanceof HTMLElement) {
								context.lastFocusRef.current = from;
							}
							if (event.target instanceof HTMLElement) {
								event.preventDefault();
								event.target.focus();
							}
						}}
						onCloseAutoFocus={(event) => {
							event.preventDefault();
							context.lastFocusRef.current?.focus();
						}}
						className={cn(
							frameClass,
							OVERLAY_LAYER,
							"fixed inset-y-0 overflow-hidden shadow-basalt-modal",
							side === "right" ? "right-0" : "left-0",
						)}
						style={{ width, ...style }}
						{...props}
					>
						{body}
						{resize}
					</DialogPrimitive.Content>
				</DialogPortal>
			</Dialog>
		);
	}
	return (
		<aside
			ref={asideRef}
			data-basalt-sidebar=""
			data-collapsed={collapsed ? "" : undefined}
			data-side={side}
			aria-busy={context?.loading || undefined}
			onMouseEnter={(event) => {
				if (context?.peek && context.collapsed) {
					context.setPeeking(true);
				}
				onMouseEnter?.(event);
			}}
			onMouseLeave={(event) => {
				if (context?.peek) {
					context.setPeeking(false);
				}
				onMouseLeave?.(event);
			}}
			className={cn(
				frameClass,
				"sticky overflow-hidden",
				side === "right" ? "order-last" : undefined,
				collapsed && "w-basalt-rail",
			)}
			style={!collapsed ? { width, ...style } : style}
			{...props}
		>
			{body}
			{resize}
		</aside>
	);
}

const SIDEBAR_ROW_CLASS =
	"basalt-sidebar-row text-basalt-md leading-basalt-row [&>svg:first-child]:size-basalt-icon-lg [&>svg:first-child]:mx-[calc((var(--basalt-size-sidebar-brand-slot)-var(--basalt-size-icon-lg))/2)]";

const SIDEBAR_ICON_SLOT_CLASS =
	"flex size-basalt-icon-lg shrink-0 items-center justify-center [&>svg]:size-basalt-icon-lg [&>svg]:shrink-0";

const SIDEBAR_ICON_SLOT_EXPANDED_CLASS =
	"mx-[calc((var(--basalt-size-sidebar-brand-slot)-var(--basalt-size-icon-lg))/2)]";

export interface SidebarHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export function SidebarHeader({ className, ...props }: SidebarHeaderProps) {
	return (
		<div
			data-slot="sidebar-header"
			className={cn(
				"flex h-basalt-14 shrink-0 items-center gap-basalt-row-gap px-basalt-layout-lg",
				className,
			)}
			{...props}
		/>
	);
}

const SIDEBAR_BRAND_LOGO_CLASS =
	"basalt-sidebar-brand-logo [&>a]:flex [&>a]:size-full [&>a]:items-center [&>a]:justify-center [&>a>img]:size-full [&>a>svg]:size-full [&>img]:size-full [&>svg]:size-full [&_img]:object-contain";

export interface SidebarBrandProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	/**
	 * Brand mark rendered in the fixed collapsed-rail slot. The slot sizes a direct
	 * `img`/`svg` child (or one wrapped in a single link) to `--basalt-size-sidebar-logo`
	 * and centers it on the rail axis; pass the mark without size classes.
	 */
	logo: ReactNode;
	/** Product or workspace name. */
	name: ReactNode;
	/** Optional version or release metadata, rendered as a secondary badge at the auxiliary type size. */
	version?: ReactNode;
	/** Optional trailing action, conventionally a `SidebarToggle`. */
	action?: ReactNode;
}

export function SidebarBrand({
	logo,
	name,
	version,
	action,
	className,
	...props
}: SidebarBrandProps) {
	return (
		<div
			data-slot="sidebar-brand"
			className={cn(
				"relative flex h-full min-w-0 flex-1 items-center gap-basalt-row-gap",
				className,
			)}
			{...props}
		>
			<span data-slot="sidebar-brand-logo" className={SIDEBAR_BRAND_LOGO_CLASS}>
				{logo}
			</span>
			<div
				data-slot="sidebar-brand-copy"
				className="flex min-w-0 flex-1 items-center gap-basalt-row-gap overflow-hidden whitespace-nowrap"
			>
				<span
					data-slot="sidebar-brand-name"
					className="min-w-0 truncate text-basalt-base font-semibold"
				>
					{name}
				</span>
				{version != null ? (
					<Badge
						data-slot="sidebar-brand-version"
						className="shrink-0 text-basalt-muted-foreground"
					>
						{version}
					</Badge>
				) : null}
			</div>
			{action ? (
				<div data-slot="sidebar-brand-action" className="basalt-sidebar-brand-action">
					{action}
				</div>
			) : null}
		</div>
	);
}

export interface SidebarToggleProps extends Omit<
	ButtonProps,
	"children" | "size" | "aria-expanded"
> {
	/** Accessible label while the sidebar is collapsed. @default "Expand sidebar" */
	expandLabel?: string;
	/** Accessible label while the sidebar is expanded. @default "Collapse sidebar" */
	collapseLabel?: string;
	/**
	 * `toggle` collapses or expands the sidebar through context and shows a tooltip.
	 * `dismiss` closes a drawer that hosts the sidebar (for example a mobile `Sheet`): it calls
	 * `onDismiss`, never changes the collapsed state and renders no tooltip, so a drawer that
	 * auto-focuses the button still closes on the first Escape.
	 * @default "toggle"
	 */
	mode?: "toggle" | "dismiss";
	/** Called on click in `dismiss` mode unless the click handler prevented default. */
	onDismiss?: () => void;
	/** Accessible label in `dismiss` mode. @default "Close navigation" */
	dismissLabel?: string;
}

export function SidebarToggle({
	"aria-label": ariaLabel,
	expandLabel = "Expand sidebar",
	collapseLabel = "Collapse sidebar",
	mode = "toggle",
	onDismiss,
	dismissLabel = "Close navigation",
	onClick,
	variant = "ghost",
	...props
}: SidebarToggleProps) {
	if (mode === "dismiss") {
		return (
			<Button
				{...props}
				data-slot="sidebar-toggle"
				data-mode="dismiss"
				variant={variant}
				size="icon-sm"
				aria-label={ariaLabel ?? dismissLabel}
				onClick={(event) => {
					onClick?.(event);
					if (!event.defaultPrevented) onDismiss?.();
				}}
			>
				<PanelLeft aria-hidden="true" />
			</Button>
		);
	}
	return (
		<SidebarCollapseToggle
			{...{ ariaLabel, expandLabel, collapseLabel, onClick, variant, props }}
		/>
	);
}

function SidebarCollapseToggle({
	ariaLabel,
	expandLabel,
	collapseLabel,
	onClick,
	variant,
	props,
}: {
	ariaLabel: string | undefined;
	expandLabel: string;
	collapseLabel: string;
	onClick: SidebarToggleProps["onClick"];
	variant: SidebarToggleProps["variant"];
	props: Omit<ButtonProps, "children" | "size" | "aria-expanded">;
}) {
	const { collapsed, setCollapsed, side } = useSidebar();
	const label = ariaLabel ?? (collapsed ? expandLabel : collapseLabel);
	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<Button
						{...props}
						data-slot="sidebar-toggle"
						variant={variant}
						size="icon-sm"
						aria-expanded={!collapsed}
						aria-label={label}
						onClick={(event) => {
							onClick?.(event);
							if (!event.defaultPrevented) setCollapsed(!collapsed);
						}}
					>
						<PanelLeft aria-hidden="true" />
					</Button>
				</TooltipTrigger>
				<TooltipContent side={side === "right" ? "left" : "right"}>{label}</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

function parseShortcut(shortcut: string): { mod: boolean; key: string } | null {
	const trimmed = shortcut.trim();
	if (!trimmed) return null;
	if (trimmed === "/") return { mod: false, key: "/" };
	const compact = trimmed.replace(/\s+/g, "");
	const modMatch = compact.match(/^(?:⌘|Cmd\+|Ctrl\+|Mod\+)(.+)$/i);
	if (modMatch) {
		return { mod: true, key: modMatch[1].toLowerCase() };
	}
	if (compact.length === 1) {
		return { mod: false, key: compact.toLowerCase() };
	}
	return null;
}

function isEditableTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	const tag = target.tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/**
 * Props for `SidebarSearch`. Renders a native `<button>` element and accepts all standard button HTML attributes and click handlers.
 */
export interface SidebarSearchProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/**
	 * Shortcut key display label rendered inside the trailing kbd tag.
	 * @default "⌘K"
	 */
	shortcut?: string;
	/**
	 * Register a global keyboard listener matching `shortcut` (for example `⌘K` or `/`) that clicks this button.
	 * Editable fields (`input`, `textarea`, `select`, `contentEditable`) are ignored.
	 * @default false
	 */
	registerShortcut?: boolean;
}

export function SidebarSearch({
	shortcut = "⌘K",
	registerShortcut = false,
	className,
	children,
	...props
}: SidebarSearchProps) {
	const context = useContext(SidebarContext);
	const collapsed = isRailCollapsed(context);
	const buttonRef = useRef<HTMLButtonElement>(null);
	// The tooltip only exists in the collapsed rail. Radix closes a hoverable tooltip from its
	// mounted content, so a hover that crossed the expanded row (no content) would otherwise
	// stay "open" and appear the moment the rail collapses. Reset on every rail transition:
	// only focus still on the button (keyboard users) carries the tooltip across.
	const [tooltipOpen, setTooltipOpen] = useState(false);
	useLayoutEffect(() => {
		setTooltipOpen(collapsed && buttonRef.current === document.activeElement);
	}, [collapsed]);
	useEffect(() => {
		if (!registerShortcut) return;
		const parsed = parseShortcut(shortcut);
		if (!parsed) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.defaultPrevented || event.isComposing) return;
			const keyMatch = event.key.toLowerCase() === parsed.key;
			if (!keyMatch) return;
			if (parsed.mod) {
				if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
			} else {
				if (event.metaKey || event.ctrlKey || event.altKey || isEditableTarget(event.target)) {
					return;
				}
			}
			const button = buttonRef.current;
			if (!button || button.disabled) return;
			event.preventDefault();
			button.click();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [registerShortcut, shortcut]);
	const button = (
		<button
			type="button"
			data-slot="sidebar-search"
			data-basalt-hover-item={collapsed ? "" : undefined}
			data-sidebar-row={collapsed ? "" : undefined}
			data-hover-selected={collapsed ? "false" : undefined}
			className={cn(
				collapsed ? NAV_ITEM_CLASS : cn(BASALT_UI_CLASS, NAV_ROW_CLASS),
				SIDEBAR_ROW_CLASS,
				collapsed
					? "relative w-basalt-control justify-center"
					: "w-full cursor-pointer bg-basalt-secondary transition-colors basalt-motion hover:bg-basalt-hover",
				className,
			)}
			{...props}
			ref={buttonRef}
		>
			<Search className="text-basalt-foreground" aria-hidden="true" />
			<span
				className={
					collapsed
						? "sr-only"
						: "flex-1 text-left text-basalt-md leading-basalt-row text-basalt-foreground"
				}
			>
				{children}
				{collapsed && shortcut ? ` (${shortcut})` : null}
			</span>
			{!collapsed ? (
				<Kbd className="pointer-events-none hidden sm:inline-flex">{shortcut}</Kbd>
			) : null}
		</button>
	);
	return (
		<TooltipProvider>
			<Tooltip delayDuration={0} open={collapsed && tooltipOpen} onOpenChange={setTooltipOpen}>
				<TooltipTrigger asChild>{button}</TooltipTrigger>
				{collapsed ? (
					<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
						{children}
						{shortcut ? ` (${shortcut})` : null}
					</TooltipContent>
				) : null}
			</Tooltip>
		</TooltipProvider>
	);
}

const SIDEBAR_ACTION_VARIANT_CLASS: Record<SidebarActionVariant, string> = {
	primary:
		"bg-basalt-primary text-basalt-primary-foreground hover:bg-basalt-primary-hover hover:text-basalt-primary-foreground",
	secondary:
		"bg-basalt-secondary text-basalt-foreground border border-basalt-border/70 hover:bg-basalt-hover",
	outline:
		"bg-transparent text-basalt-foreground border border-basalt-border hover:bg-basalt-hover",
	dashed:
		"bg-transparent text-basalt-muted-foreground border border-dashed border-basalt-border hover:border-basalt-foreground/40 hover:bg-basalt-hover hover:text-basalt-foreground",
};

export interface SidebarActionProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children"
> {
	/** Visual emphasis of the sidebar action row. @default "primary" */
	variant?: SidebarActionVariant;
	/** Leading icon centered on the collapsed rail axis. */
	icon?: ReactNode;
	/** Optional trailing keyboard shortcut label (visual only). Hidden when collapsed. */
	shortcut?: string;
	/** Tooltip content shown beside the collapsed icon button. Defaults to `children`. */
	tooltip?: ReactNode;
	/** Optional route interpreted by `LinkProvider`; renders as a link instead of a button. */
	href?: string;
	/** Visible action label (rendered `sr-only` when collapsed). */
	children: ReactNode;
}

/**
 * Full-width primary or creation CTA placed near the top of `SidebarNav` (or inside a group).
 * Automatically shrinks to a centered icon button with a tooltip on a collapsed rail.
 */
export function SidebarAction({
	variant = "primary",
	icon,
	shortcut,
	tooltip,
	href,
	className,
	children,
	type = "button",
	...props
}: SidebarActionProps) {
	const context = useContext(SidebarContext);
	const collapsed = isRailCollapsed(context);
	const ariaLabel =
		props["aria-label"] ?? (collapsed && typeof children === "string" ? children : undefined);
	const sharedClass = cn(
		BASALT_UI_CLASS,
		NAV_ROW_CLASS,
		FOCUS_INSET,
		SIDEBAR_ROW_CLASS,
		"cursor-pointer font-medium transition-colors basalt-motion no-underline hover:no-underline disabled:pointer-events-none disabled:opacity-50",
		SIDEBAR_ACTION_VARIANT_CLASS[variant],
		collapsed ? "relative w-basalt-control justify-center px-0" : "w-full",
		className,
	);
	const inner = (
		<>
			{icon ? (
				<span
					className={cn(SIDEBAR_ICON_SLOT_CLASS, !collapsed && SIDEBAR_ICON_SLOT_EXPANDED_CLASS)}
				>
					{icon}
				</span>
			) : null}
			<span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate text-left"}>
				{children}
			</span>
			{!collapsed && shortcut ? (
				<Kbd
					className={cn(
						"pointer-events-none hidden sm:inline-flex",
						variant === "primary" &&
							"border-basalt-primary-foreground/25 bg-basalt-primary-foreground/15 text-basalt-primary-foreground",
					)}
				>
					{shortcut}
				</Kbd>
			) : null}
		</>
	);
	const control =
		href !== undefined ? (
			<Link
				href={href}
				data-slot="sidebar-action"
				data-variant={variant}
				aria-label={ariaLabel}
				className={sharedClass}
				onClick={props.onClick as unknown as AnchorHTMLAttributes<HTMLAnchorElement>["onClick"]}
			>
				{inner}
			</Link>
		) : (
			<button
				type={type}
				data-slot="sidebar-action"
				data-variant={variant}
				aria-label={ariaLabel}
				className={sharedClass}
				{...props}
			>
				{inner}
			</button>
		);
	if (!collapsed) return control;
	return (
		<TooltipProvider>
			<Tooltip delayDuration={0}>
				<TooltipTrigger asChild>{control}</TooltipTrigger>
				<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
					{tooltip ?? children}
					{shortcut ? ` (${shortcut})` : null}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

export interface SidebarSwitcherProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children"
> {
	/** Leading mark or icon centered on the collapsed rail axis. */
	icon?: ReactNode;
	/** Primary workspace, repository, tenant, or environment name. */
	label: ReactNode;
	/** Optional secondary metadata (branch, role, region). Hidden when collapsed. */
	subtitle?: ReactNode;
	/** Tooltip shown on the collapsed rail. Defaults to `label`. */
	tooltip?: ReactNode;
	/** Render onto a single child element (for example a `DropdownMenuTrigger` or `PopoverTrigger`). */
	asChild?: boolean;
}

/**
 * Context switcher trigger (workspace, repository, tenant, or environment).
 * Automatically shrinks to a centered icon button with a tooltip on a collapsed rail.
 */
export function SidebarSwitcher({
	icon,
	label,
	subtitle,
	tooltip,
	asChild = false,
	type = "button",
	className,
	...props
}: SidebarSwitcherProps) {
	const context = useContext(SidebarContext);
	const collapsed = isRailCollapsed(context);
	const ariaLabel =
		props["aria-label"] ?? (collapsed && typeof label === "string" ? label : undefined);
	const classes = cn(
		BASALT_UI_CLASS,
		FOCUS_INSET,
		"flex shrink-0 cursor-pointer items-center gap-basalt-row-gap rounded-basalt-md border border-basalt-border bg-basalt-secondary text-left text-basalt-foreground transition-colors basalt-motion hover:bg-basalt-hover disabled:pointer-events-none disabled:opacity-50",
		collapsed
			? "h-basalt-control w-basalt-control justify-center px-0 py-0"
			: "min-h-basalt-control w-full px-basalt-row-x py-basalt-row-y",
		className,
	);
	const content = (
		<>
			{icon ? (
				<span
					className={cn(
						"flex size-basalt-icon-lg shrink-0 items-center justify-center [&>svg]:size-basalt-icon-lg",
					)}
					aria-hidden="true"
				>
					{icon}
				</span>
			) : null}
			{collapsed ? (
				<span className="sr-only">{label}</span>
			) : (
				<>
					<span className="min-w-0 flex-1">
						<span className="block truncate text-basalt-md font-medium leading-basalt-tight">
							{label}
						</span>
						{subtitle != null ? (
							<span className="block truncate text-basalt-xs text-basalt-muted-foreground leading-basalt-tight">
								{subtitle}
							</span>
						) : null}
					</span>
					<ChevronsUpDown
						className="size-basalt-icon shrink-0 text-basalt-muted-foreground"
						aria-hidden="true"
					/>
				</>
			)}
		</>
	);
	const trigger = asChild ? (
		<Slot data-slot="sidebar-switcher" aria-label={ariaLabel} className={classes} {...props}>
			{content}
		</Slot>
	) : (
		<button
			type={type}
			data-slot="sidebar-switcher"
			aria-label={ariaLabel}
			className={classes}
			{...props}
		>
			{content}
		</button>
	);
	if (!collapsed) return trigger;
	return (
		<TooltipProvider>
			<Tooltip delayDuration={0}>
				<TooltipTrigger asChild>{trigger}</TooltipTrigger>
				<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
					{tooltip ?? (
						<>
							{label}
							{subtitle != null && (typeof subtitle === "string" || typeof subtitle === "number")
								? ` · ${subtitle}`
								: null}
						</>
					)}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

export interface SidebarNavProps extends HTMLAttributes<HTMLElement> {}

export function SidebarNav({ className, ...props }: SidebarNavProps) {
	const highlightRef = useHoverHighlight(undefined, { restoreOnPointerLeave: false });
	return (
		<nav
			ref={highlightRef}
			data-slot="sidebar-nav"
			className={cn(
				NAV_LIST_CLASS,
				"basalt-sidebar-nav min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain",
				className,
			)}
			{...props}
		/>
	);
}

export interface SidebarPartitionProps extends HTMLAttributes<HTMLElement> {
	/** Optional tabular item count shown at the trailing edge. */
	count?: ReactNode;
	/** Optional compact trailing action rendered beside the partition label. */
	action?: ReactNode;
}

function SidebarSectionCount({ count }: { count: ReactNode }) {
	if (count == null) return null;
	return (
		<span
			data-slot="sidebar-section-count"
			className="inline-flex h-basalt-4 min-w-basalt-4 shrink-0 items-center justify-center rounded-basalt-full bg-basalt-foreground/6 px-basalt-space-sm text-basalt-xs font-medium normal-case tracking-normal tabular-nums leading-basalt-tight text-basalt-muted-foreground"
		>
			{count}
		</span>
	);
}

export function SidebarPartition({
	count,
	action,
	className,
	children,
	...props
}: SidebarPartitionProps) {
	const context = useContext(SidebarContext);
	if (isRailCollapsed(context)) {
		return null;
	}
	const baseClass =
		"shrink-0 px-basalt-row-x pt-basalt-layout pb-basalt-space-sm text-basalt-xs font-medium tracking-wider text-basalt-muted-foreground uppercase";
	if (count === undefined && action === undefined) {
		return (
			<p data-slot="sidebar-partition" className={cn(baseClass, className)} {...props}>
				{children}
			</p>
		);
	}
	return (
		<div
			data-slot="sidebar-partition"
			className={cn(baseClass, "flex items-center justify-between gap-basalt-row-gap", className)}
			{...props}
		>
			<span className="flex min-w-0 items-center gap-basalt-space-md">
				<span className="min-w-0 truncate">{children}</span> <SidebarSectionCount count={count} />
			</span>
			{action ? (
				<div className="flex shrink-0 items-center gap-basalt-space-sm">{action}</div>
			) : null}
		</div>
	);
}

type SidebarRowProps = {
	/** Mark the item as the current page. @default false */
	active?: boolean;
	/** Visual emphasis of the row. @default "default" */
	variant?: SidebarItemVariant;
	/** Leading icon placed in the centered rail slot. Enables automatic collapsed icon-rail rendering. */
	icon?: ReactNode;
	/** Primary row label. Enables automatic collapsed icon-rail rendering with a tooltip. */
	label?: ReactNode;
	/** Optional secondary muted line rendered under `label` when expanded. */
	subtitle?: ReactNode;
	/** Right-aligned tabular count or metric. Hidden on the collapsed rail and appended to the default tooltip. */
	count?: ReactNode;
	/** Emphasis style for `count`. @default "neutral" */
	countTone?: SidebarCountTone;
	/** Optional compact trailing badge rendered via `Badge`. Hidden when collapsed. */
	badge?: ReactNode;
	/** Semantic tone of `badge`. @default "neutral" */
	badgeTone?: BadgeTone;
	/** Surface style of `badge`. @default "soft" */
	badgeVariant?: BadgeVariant;
	/** Optional trailing keyboard shortcut label. Hidden when collapsed. */
	shortcut?: string;
	/** Status or unread indicator dot. Repositions to the icon corner when collapsed. */
	dot?: SidebarDot;
	/** Show a spinning loader in the trailing slot (replacing `count`). */
	loading?: boolean;
	/** Show a subtle trailing external-link indicator (`ArrowUpRight`). */
	external?: boolean;
	/** Separate row actions rendered as a sibling outside the navigation link/button. Swaps with trailing metadata on hover or focus. */
	actions?: ReactNode;
	/** Tooltip shown on the collapsed icon rail. Defaults to `label` (plus scalar `count`). */
	tooltip?: ReactNode;
	/** Item content (used when `icon`/`label` are omitted, or appended alongside them). */
	children?: ReactNode;
	/** Additional CSS classes. */
	className?: string;
};

type SidebarButtonRowProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "className" | "disabled"
> &
	SidebarRowProps & {
		asChild?: false;
		disabled?: boolean;
		href?: never;
	};

type SidebarSlotRowProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "className" | "disabled"
> &
	SidebarRowProps & {
		/** Render the item onto its single enabled child element. */
		asChild: true;
		disabled?: never;
		href?: never;
	};

type SidebarLinkRowProps = Omit<
	AnchorHTMLAttributes<HTMLAnchorElement>,
	"children" | "className" | "href"
> &
	SidebarRowProps & {
		/** Application route interpreted by LinkProvider. */
		href: string;
		asChild?: never;
	};

export type SidebarItemProps = SidebarButtonRowProps | SidebarSlotRowProps | SidebarLinkRowProps;

function rejectDisabledAsChild(props: { asChild?: boolean; disabled?: boolean }) {
	if (props.asChild && props.disabled) {
		throw new Error("Sidebar asChild rows do not support disabled; use a native button row");
	}
}

function renderItemTrailing(props: SidebarRowProps) {
	const {
		count,
		countTone = "neutral",
		badge,
		badgeTone,
		badgeVariant,
		shortcut,
		dot,
		loading,
		external,
	} = props;
	const hasTrailing =
		dot || loading || count != null || badge != null || Boolean(shortcut) || external;
	if (!hasTrailing) return null;
	return (
		<span
			data-slot="sidebar-item-trailing"
			className="flex shrink-0 items-center gap-basalt-space-sm"
		>
			<SidebarStatusDot dot={dot} />
			{loading ? (
				<Loader2
					className="size-basalt-icon-sm animate-spin text-basalt-muted-foreground"
					aria-hidden="true"
				/>
			) : count != null ? (
				<span
					data-slot="sidebar-item-count"
					className={cn(
						"text-basalt-xs tabular-nums leading-basalt-tight",
						countTone === "attention"
							? "rounded-basalt-full bg-basalt-foreground px-basalt-space-md py-basalt-space-xs font-medium text-basalt-background"
							: "text-basalt-muted-foreground",
					)}
				>
					{count}
				</span>
			) : null}
			{badge != null ? (
				<Badge
					tone={badgeTone}
					variant={badgeVariant}
					className="text-basalt-xs leading-basalt-tight"
				>
					{badge}
				</Badge>
			) : null}
			{shortcut ? (
				<Kbd className="pointer-events-none hidden sm:inline-flex">{shortcut}</Kbd>
			) : null}
			{external ? (
				<ArrowUpRight
					className="size-basalt-icon-sm text-basalt-muted-foreground"
					aria-hidden="true"
				/>
			) : null}
		</span>
	);
}

function renderStructuredContent(props: SidebarRowProps, collapsed: boolean) {
	const iconSlot = props.icon ? (
		<span className={cn(SIDEBAR_ICON_SLOT_CLASS, !collapsed && SIDEBAR_ICON_SLOT_EXPANDED_CLASS)}>
			{props.icon}
		</span>
	) : null;
	if (collapsed) {
		return (
			<>
				{iconSlot}
				<span className="sr-only">{props.label ?? props.children}</span>
				<SidebarStatusDot dot={props.dot} corner />
			</>
		);
	}
	return (
		<>
			{iconSlot}
			<span className="min-w-0 flex-1 text-left">
				{props.label != null ? (
					<span className="block truncate">{props.label}</span>
				) : (
					props.children
				)}
				{props.subtitle != null ? (
					<span className="block truncate text-basalt-xs font-normal text-basalt-muted-foreground leading-basalt-tight">
						{props.subtitle}
					</span>
				) : null}
			</span>
			{renderItemTrailing(props)}
		</>
	);
}

function defaultCollapsedTooltip(props: SidebarRowProps): ReactNode {
	if (props.tooltip !== undefined) return props.tooltip;
	const base = props.label ?? props.children;
	if (props.count != null && (typeof props.count === "string" || typeof props.count === "number")) {
		return (
			<>
				{base} <span className="text-basalt-muted-foreground">· {props.count}</span>
			</>
		);
	}
	return base;
}

export function SidebarItem(props: SidebarItemProps) {
	rejectDisabledAsChild(props);
	const context = useContext(SidebarContext);
	const isStructured = props.icon !== undefined || props.label !== undefined;
	const collapsed = isStructured && isRailCollapsed(context);
	const hasActions = !collapsed && props.actions !== undefined && props.actions !== null;
	const variant = props.variant ?? "default";
	const active = props.active ?? false;
	const {
		icon: _icon,
		label: _label,
		subtitle: _subtitle,
		count: _count,
		countTone: _countTone,
		badge: _badge,
		badgeTone: _badgeTone,
		badgeVariant: _badgeVariant,
		shortcut: _shortcut,
		dot: _dot,
		loading: _loading,
		external: _external,
		actions: _actions,
		tooltip: _tooltip,
		variant: _variant,
		active: _active,
		children,
		className,
		...rest
	} = props;

	const content = isStructured ? renderStructuredContent(props, collapsed) : children;
	const ariaLabel =
		rest["aria-label"] ?? (collapsed && typeof props.label === "string" ? props.label : undefined);
	const rowClass = cn(
		NAV_ITEM_CLASS,
		SIDEBAR_ROW_CLASS,
		collapsed ? "relative w-basalt-control justify-center px-0" : "w-full",
		variant === "primary" &&
			"bg-basalt-primary text-basalt-primary-foreground hover:bg-basalt-primary-hover hover:text-basalt-primary-foreground",
		"text-inherit no-underline hover:no-underline",
		hasActions ? "flex-1 hover:bg-transparent" : className,
	);

	const hoverAttrs = hasActions
		? {}
		: {
				"data-basalt-hover-item": "",
				"data-sidebar-row": "",
				"data-hover-selected": active,
			};

	let element: ReactNode;
	if (typeof props.href === "string") {
		const { href, ...linkProps } = rest as Omit<SidebarLinkRowProps, keyof SidebarRowProps>;
		element = (
			<Link
				{...linkProps}
				href={href}
				aria-current={active ? "page" : undefined}
				aria-label={ariaLabel}
				data-slot={hasActions ? "sidebar-item-main" : undefined}
				{...hoverAttrs}
				className={rowClass}
			>
				{content}
			</Link>
		);
	} else {
		const {
			asChild = false,
			type = "button",
			...buttonProps
		} = rest as Omit<SidebarButtonRowProps | SidebarSlotRowProps, keyof SidebarRowProps>;
		const sharedProps = {
			"aria-current": active ? ("page" as const) : undefined,
			"aria-label": ariaLabel,
			"data-slot": hasActions ? "sidebar-item-main" : undefined,
			...hoverAttrs,
			className: rowClass,
		};
		element = asChild ? (
			<Slot {...buttonProps} {...sharedProps}>
				{content}
			</Slot>
		) : (
			<button {...buttonProps} type={type} {...sharedProps}>
				{content}
			</button>
		);
	}

	if (hasActions) {
		const isDisabled = "disabled" in props && Boolean(props.disabled);
		return (
			<div
				data-slot="sidebar-item-row"
				data-basalt-hover-item=""
				data-sidebar-row=""
				data-hover-selected={active}
				data-disabled={isDisabled ? "" : undefined}
				className={cn(
					BASALT_UI_CLASS,
					"basalt-nav-item rounded-basalt-md",
					variant === "primary" &&
						"bg-basalt-primary text-basalt-primary-foreground hover:bg-basalt-primary-hover hover:text-basalt-primary-foreground",
					isDisabled && "pointer-events-none opacity-50",
					className,
				)}
			>
				{element}
				<div data-slot="sidebar-item-actions">{props.actions}</div>
			</div>
		);
	}

	if (collapsed) {
		return (
			<TooltipProvider>
				<Tooltip delayDuration={0}>
					<TooltipTrigger asChild>{element}</TooltipTrigger>
					<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
						{defaultCollapsedTooltip(props)}
					</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		);
	}

	return element;
}

export type SidebarIconItemProps =
	SidebarButtonRowProps | SidebarSlotRowProps | SidebarLinkRowProps;

export function SidebarIconItem(props: SidebarIconItemProps) {
	rejectDisabledAsChild(props);
	const {
		icon: _icon,
		label: _label,
		subtitle: _subtitle,
		count: _count,
		countTone: _countTone,
		badge: _badge,
		badgeTone: _badgeTone,
		badgeVariant: _badgeVariant,
		shortcut: _shortcut,
		dot,
		loading: _loading,
		external: _external,
		actions: _actions,
		tooltip: _tooltip,
		variant: _variant,
		active = false,
		children,
		className,
		...rest
	} = props;
	const rowClass = cn(
		NAV_ITEM_CLASS,
		SIDEBAR_ROW_CLASS,
		"relative w-basalt-control justify-center text-inherit no-underline hover:no-underline",
		className,
	);
	const inner = (
		<>
			{children}
			<SidebarStatusDot dot={dot} corner />
		</>
	);
	if (typeof props.href === "string") {
		const { href, ...linkProps } = rest as Omit<SidebarLinkRowProps, keyof SidebarRowProps>;
		return (
			<Link
				{...linkProps}
				href={href}
				aria-current={active ? "page" : undefined}
				data-basalt-hover-item=""
				data-sidebar-row=""
				data-hover-selected={active}
				className={rowClass}
			>
				{inner}
			</Link>
		);
	}
	const {
		asChild = false,
		type = "button",
		...buttonProps
	} = rest as Omit<SidebarButtonRowProps | SidebarSlotRowProps, keyof SidebarRowProps>;
	const sharedProps = {
		"aria-current": active ? ("page" as const) : undefined,
		"data-basalt-hover-item": "",
		"data-sidebar-row": "",
		"data-hover-selected": active,
		className: rowClass,
	};
	if (asChild) {
		return (
			<Slot {...buttonProps} {...sharedProps}>
				{children}
			</Slot>
		);
	}
	return (
		<button {...buttonProps} type={type} {...sharedProps}>
			{inner}
		</button>
	);
}

/**
 * Props for `SidebarGroup`. Supports both uncontrolled (`defaultOpen`) and controlled (`open` / `onOpenChange`) disclosure, plus optional `count`, `action`, and static (`collapsible={false}`) modes.
 */
export interface SidebarGroupProps {
	/**
	 * Section label displayed on the group header.
	 */
	label: ReactNode;
	/**
	 * Controlled open state for the collapsible group.
	 */
	open?: boolean;
	/**
	 * Called when the open state changes.
	 */
	onOpenChange?: (open: boolean) => void;
	/**
	 * Uncontrolled initial open state for the collapsible group.
	 * @default true
	 */
	defaultOpen?: boolean;
	/**
	 * Allow collapsing/expanding the group. When `false`, renders a static compact section header.
	 * @default true
	 */
	collapsible?: boolean;
	/**
	 * Optional tabular count rendered beside the group label.
	 */
	count?: ReactNode;
	/**
	 * Controls whether the disclosure chevron stays visible or reveals on hover/focus/collapsed state.
	 * @default "always"
	 */
	chevronVisibility?: "always" | "hover";
	/**
	 * Optional sibling action rendered beside the group trigger.
	 */
	action?: ReactNode;
	/**
	 * Navigation items rendered inside the group.
	 */
	children: ReactNode;
}

export function SidebarGroup({
	label,
	open: openProp,
	onOpenChange,
	defaultOpen = true,
	collapsible = true,
	count,
	chevronVisibility = "always",
	action,
	children,
}: SidebarGroupProps) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const open = openProp ?? uncontrolledOpen;
	const setOpen = useCallback(
		(next: boolean) => {
			if (openProp === undefined) {
				setUncontrolledOpen(next);
			}
			onOpenChange?.(next);
		},
		[openProp, onOpenChange],
	);
	const context = useContext(SidebarContext);
	if (isRailCollapsed(context)) {
		return (
			<div
				data-slot="sidebar-group"
				data-collapsed=""
				className="flex shrink-0 flex-col gap-basalt-nav-gap"
			>
				{children}
			</div>
		);
	}
	if (!collapsible) {
		return (
			<div data-slot="sidebar-group" className="shrink-0 pt-basalt-layout-sm">
				<div className="flex items-center gap-basalt-space-xs">
					<div
						data-slot="sidebar-group-label"
						className="flex min-w-0 flex-1 items-center gap-basalt-space-md px-basalt-row-x py-basalt-row-y text-basalt-xs font-semibold leading-basalt-row tracking-wider text-basalt-muted-foreground uppercase"
					>
						<span className="min-w-0 truncate">{label}</span> <SidebarSectionCount count={count} />
					</div>
					{action ? (
						<div data-slot="sidebar-group-action" className="shrink-0">
							{action}
						</div>
					) : null}
				</div>
				<div className="flex flex-col gap-basalt-nav-gap pt-basalt-nav-gap">{children}</div>
			</div>
		);
	}
	return (
		<Collapsible
			open={open}
			onOpenChange={setOpen}
			data-slot="sidebar-group"
			data-chevron={chevronVisibility}
			className="shrink-0 pt-basalt-layout-sm"
		>
			<div className="flex items-center gap-basalt-space-xs">
				<CollapsibleTrigger asChild>
					<button
						type="button"
						data-slot="sidebar-group-label"
						className={cn(
							"flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-basalt-row-gap rounded-basalt-md px-basalt-row-x py-basalt-row-y text-left text-basalt-xs font-semibold leading-basalt-row tracking-wider text-basalt-muted-foreground uppercase transition-colors basalt-motion hover:text-basalt-foreground",
							FOCUS_INSET,
						)}
					>
						<span className="flex min-w-0 items-center gap-basalt-space-md">
							<span className="min-w-0 truncate">{label}</span>{" "}
							<SidebarSectionCount count={count} />
						</span>
						<ChevronUp
							data-slot="sidebar-group-chevron"
							className={cn(
								"size-basalt-icon shrink-0 me-[calc((var(--basalt-size-icon-lg)-var(--basalt-size-icon))/2)] text-basalt-muted-foreground transition-transform basalt-motion duration-basalt-normal",
								OVERLAY_MOTION,
								!open && "rotate-180",
							)}
						/>
					</button>
				</CollapsibleTrigger>
				{action ? (
					<div data-slot="sidebar-group-action" className="shrink-0">
						{action}
					</div>
				) : null}
			</div>
			<CollapsibleContent unstyled>
				<div className="flex flex-col gap-basalt-nav-gap pt-basalt-nav-gap">{children}</div>
			</CollapsibleContent>
		</Collapsible>
	);
}

export interface SidebarGroupActionProps extends Omit<ButtonProps, "size"> {}

/** Compact icon button intended for the `action` slot beside a `SidebarGroup` or `SidebarPartition` label. */
export function SidebarGroupAction({
	variant = "ghost",
	className,
	...props
}: SidebarGroupActionProps) {
	return (
		<Button
			variant={variant}
			size="icon-sm"
			data-slot="sidebar-group-action-button"
			className={cn(
				"shrink-0 text-basalt-muted-foreground hover:text-basalt-foreground",
				className,
			)}
			{...props}
		/>
	);
}

export interface SidebarSubListProps extends HTMLAttributes<HTMLDivElement> {}

/** Indented nested navigation container with a vertical guide line aligned to the parent icon center. Hidden when the sidebar is collapsed. */
export function SidebarSubList({ className, ...props }: SidebarSubListProps) {
	const context = useContext(SidebarContext);
	if (isRailCollapsed(context)) {
		return null;
	}
	return (
		<div
			data-slot="sidebar-sub-list"
			className={cn("basalt-sidebar-sub-list", className)}
			{...props}
		/>
	);
}

export interface SidebarCardProps extends Omit<HTMLAttributes<HTMLElement>, "onClick"> {
	/** Optional icon shown as a compact rail beacon when the sidebar is collapsed. */
	collapsedIcon?: ReactNode;
	/** Optional status dot displayed on the collapsed icon beacon. */
	dot?: SidebarDot;
	/** Tooltip shown on the collapsed icon beacon. */
	tooltip?: ReactNode;
	/** Makes the card clickable (renders a `<button>` instead of a `<div>`). */
	onClick?: () => void;
}

/**
 * Compact L2 surface card for runtime status, telemetry, quota, or connection info inside `SidebarFooter` or below `SidebarNav`.
 * Hides on the collapsed rail unless `collapsedIcon` is provided.
 */
export function SidebarCard({
	collapsedIcon,
	dot,
	tooltip,
	onClick,
	className,
	children,
	...props
}: SidebarCardProps) {
	const context = useContext(SidebarContext);
	const collapsed = isRailCollapsed(context);
	if (collapsed) {
		if (!collapsedIcon) return null;
		const beaconClass = cn(
			BASALT_UI_CLASS,
			FOCUS_INSET,
			"relative flex h-basalt-control w-basalt-control shrink-0 items-center justify-center rounded-basalt-md border border-basalt-border/60 bg-basalt-secondary text-basalt-foreground [&>svg]:size-basalt-icon-lg",
			onClick && "cursor-pointer transition-colors basalt-motion hover:bg-basalt-hover",
			className,
		);
		const beacon = onClick ? (
			<button
				type="button"
				data-slot="sidebar-card"
				data-collapsed=""
				aria-label={props["aria-label"] ?? (typeof tooltip === "string" ? tooltip : undefined)}
				onClick={onClick}
				className={beaconClass}
			>
				{collapsedIcon}
				<SidebarStatusDot dot={dot} corner />
			</button>
		) : (
			<div data-slot="sidebar-card" data-collapsed="" className={beaconClass}>
				{collapsedIcon}
				<SidebarStatusDot dot={dot} corner />
			</div>
		);
		if (!tooltip) return beacon;
		return (
			<TooltipProvider>
				<Tooltip delayDuration={0}>
					<TooltipTrigger asChild>{beacon}</TooltipTrigger>
					<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
						{tooltip}
					</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		);
	}
	const cardClass = cn(
		BASALT_UI_CLASS,
		"rounded-basalt-md border border-basalt-border/60 bg-basalt-secondary p-basalt-card-sm text-left text-basalt-sm text-basalt-foreground",
		onClick &&
			cn(
				FOCUS_INSET,
				"w-full cursor-pointer transition-colors basalt-motion hover:bg-basalt-hover",
			),
		className,
	);
	if (onClick) {
		return (
			<button
				type="button"
				data-slot="sidebar-card"
				onClick={onClick}
				className={cardClass}
				{...props}
			>
				{children}
			</button>
		);
	}
	return (
		<div data-slot="sidebar-card" className={cardClass} {...props}>
			{children}
		</div>
	);
}

export interface SidebarFooterProps extends HTMLAttributes<HTMLDivElement> {}

export function SidebarFooter({ className, ...props }: SidebarFooterProps) {
	return (
		<div
			data-slot="sidebar-footer"
			className={cn(
				"basalt-sidebar-footer shrink-0 gap-basalt-content-gap pt-basalt-space-lg pb-basalt-layout",
				className,
			)}
			{...props}
		/>
	);
}

export interface SidebarUserProps {
	/**
	 * User display name.
	 */
	name: ReactNode;
	/**
	 * Secondary identity line (role, team, or session mode). Takes precedence over `email`.
	 */
	subtitle?: ReactNode;
	/**
	 * Optional user email or secondary text.
	 */
	email?: ReactNode;
	/**
	 * Avatar element slot.
	 */
	avatar?: ReactNode;
	/**
	 * Trailing action slot (e.g. settings or logout button). Hidden on the collapsed rail.
	 */
	action?: ReactNode;
	/**
	 * Account menu items (`DropdownMenuItem`, `DropdownMenuSeparator`, etc.).
	 * When provided, the entire user row (and the collapsed rail avatar) opens a `DropdownMenu`.
	 */
	menu?: ReactNode;
	/**
	 * Tooltip shown beside the avatar on the collapsed rail.
	 * @default name
	 */
	tooltip?: ReactNode;
	/**
	 * Renders the standard sign-out icon button (LogOut glyph, top tooltip) after `action` in the
	 * expanded row. Hidden on the collapsed rail.
	 */
	onSignOut?: () => void;
	/**
	 * Renders the standard sign-out control as a link to this URL (for example a Cloudflare Access
	 * logout endpoint). Takes precedence over `onSignOut`.
	 */
	signOutHref?: string;
	/**
	 * Disable the sign-out button (for example during an active request or local免登录 session).
	 * @default false
	 */
	signOutDisabled?: boolean;
	/**
	 * Accessible name and tooltip of the sign-out control.
	 * @default "Sign out"
	 */
	signOutLabel?: string;
	/**
	 * Additional CSS class name.
	 */
	className?: string;
}

function SidebarUserSignOut({
	href,
	onSignOut,
	disabled,
	label,
}: {
	href: string | undefined;
	onSignOut: (() => void) | undefined;
	disabled: boolean;
	label: string;
}) {
	const glyph = <LogOut aria-hidden="true" />;
	const control =
		href !== undefined ? (
			<LinkButton
				data-slot="sidebar-user-sign-out"
				variant="ghost"
				size="icon-sm"
				href={href}
				aria-label={label}
				className="shrink-0 text-basalt-muted-foreground hover:text-basalt-foreground"
			>
				{glyph}
			</LinkButton>
		) : (
			<Button
				data-slot="sidebar-user-sign-out"
				type="button"
				variant="ghost"
				size="icon-sm"
				disabled={disabled}
				aria-label={label}
				className="shrink-0 text-basalt-muted-foreground hover:text-basalt-foreground"
				onClick={onSignOut}
			>
				{glyph}
			</Button>
		);
	return (
		<TooltipProvider delayDuration={0}>
			<Tooltip>
				<TooltipTrigger asChild>{control}</TooltipTrigger>
				<TooltipContent side="top" sideOffset={6}>
					{label}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

/**
 * Footer identity row. Inside a collapsed `SidebarProvider` rail (and not peeking) it renders only
 * the avatar, with `tooltip` (default `name`) on hover, so apps do not branch on `collapsed`.
 * Pass `menu` to make the whole row (and collapsed avatar) a `DropdownMenu` trigger, or pass
 * `onSignOut` / `signOutHref` for the standard expanded-row sign-out button.
 */
export function SidebarUser({
	name,
	subtitle,
	email,
	avatar,
	action,
	menu,
	tooltip,
	onSignOut,
	signOutHref,
	signOutDisabled = false,
	signOutLabel = "Sign out",
	className,
}: SidebarUserProps) {
	const context = useContext(SidebarContext);
	const collapsed = isRailCollapsed(context);
	const secondary = subtitle ?? email;
	if (collapsed) {
		if (!avatar) return null;
		const avatarContent = menu ? (
			<button
				type="button"
				data-slot="sidebar-user-avatar"
				aria-label={typeof (tooltip ?? name) === "string" ? String(tooltip ?? name) : "Account"}
				className={cn(
					FOCUS_INSET,
					"inline-flex shrink-0 cursor-pointer rounded-basalt-full transition-opacity basalt-motion hover:opacity-90",
				)}
			>
				{avatar}
			</button>
		) : (
			<span data-slot="sidebar-user-avatar" className="inline-flex shrink-0">
				{avatar}
			</span>
		);
		return (
			<div
				data-slot="sidebar-user"
				data-collapsed=""
				className={cn("flex items-center", className)}
			>
				{menu ? (
					<DropdownMenu>
						<TooltipProvider>
							<Tooltip delayDuration={0}>
								<TooltipTrigger asChild>
									<DropdownMenuTrigger asChild>{avatarContent}</DropdownMenuTrigger>
								</TooltipTrigger>
								<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
									{tooltip ?? name}
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
						<DropdownMenuContent side={getTooltipSide(context)} align="end" sideOffset={8}>
							{menu}
						</DropdownMenuContent>
					</DropdownMenu>
				) : (
					<TooltipProvider>
						<Tooltip delayDuration={0}>
							<TooltipTrigger asChild>{avatarContent}</TooltipTrigger>
							<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
								{tooltip ?? name}
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				)}
			</div>
		);
	}
	if (menu) {
		return (
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<button
						type="button"
						data-slot="sidebar-user"
						className={cn(
							BASALT_UI_CLASS,
							FOCUS_INSET,
							"flex w-full cursor-pointer items-center gap-basalt-space-lg rounded-basalt-md px-basalt-space-sm py-basalt-space-sm text-left transition-colors basalt-motion hover:bg-basalt-hover",
							className,
						)}
					>
						{avatar}
						<div className="min-w-0 flex-1">
							<p className="truncate text-basalt-md font-medium text-basalt-foreground">{name}</p>
							{secondary ? (
								<p className="truncate text-basalt-sm leading-[var(--basalt-leading-inline)] text-basalt-muted-foreground">
									{secondary}
								</p>
							) : null}
						</div>
						<ChevronsUpDown
							className="size-basalt-icon shrink-0 text-basalt-muted-foreground"
							aria-hidden="true"
						/>
					</button>
				</DropdownMenuTrigger>
				<DropdownMenuContent side="top" align="start" sideOffset={8}>
					{menu}
				</DropdownMenuContent>
			</DropdownMenu>
		);
	}
	return (
		<div
			data-slot="sidebar-user"
			className={cn("flex items-center gap-basalt-space-lg", className)}
		>
			{avatar}
			<div className="min-w-0 flex-1">
				<p className="truncate text-basalt-md font-medium text-basalt-foreground">{name}</p>
				{secondary ? (
					<p className="truncate text-basalt-sm leading-[var(--basalt-leading-inline)] text-basalt-muted-foreground">
						{secondary}
					</p>
				) : null}
			</div>
			{action}
			{signOutHref !== undefined || onSignOut ? (
				<SidebarUserSignOut
					href={signOutHref}
					onSignOut={onSignOut}
					disabled={signOutDisabled}
					label={signOutLabel}
				/>
			) : null}
		</div>
	);
}

export interface SidebarDrawerProps {
	/**
	 * Controlled open state of the navigation drawer.
	 */
	open?: boolean;
	/**
	 * Called when the drawer open state changes.
	 */
	onOpenChange?: (open: boolean) => void;
	/**
	 * Sidebar chrome rendered inside a forced-expanded `SidebarProvider`.
	 * Conventionally a `Sidebar` with `resizable={false}` and a dismiss `SidebarToggle` in the brand action slot.
	 */
	children: ReactNode;
	/**
	 * Sheet content id for wiring `aria-controls` on the menu trigger.
	 */
	id?: string;
	/**
	 * Element to restore focus to when the drawer closes.
	 */
	returnFocusRef?: RefObject<HTMLElement | null>;
	/**
	 * Accessible sheet title rendered visually hidden.
	 * @default "Navigation"
	 */
	title?: ReactNode;
	/**
	 * Accessible sheet description rendered visually hidden.
	 * @default "Application navigation links and actions."
	 */
	description?: ReactNode;
	/**
	 * Show the inherited `SheetContent` close button. Defaults to `false` so it does not overlap
	 * `SidebarToggle mode="dismiss"` inside the brand header.
	 * @default false
	 */
	showCloseButton?: boolean;
	/**
	 * Whether the sheet is modal.
	 * @default true
	 */
	modal?: SheetProps["modal"];
}

/**
 * Mobile navigation drawer: a left `Sheet` hosting a forced-expanded `SidebarProvider` at the standard sidebar width.
 */
export function SidebarDrawer({
	open,
	onOpenChange,
	children,
	id,
	returnFocusRef,
	title = "Navigation",
	description = "Application navigation links and actions.",
	showCloseButton = false,
	modal,
}: SidebarDrawerProps) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange} modal={modal}>
			<SheetContent
				id={id}
				data-slot="sidebar-drawer"
				side="left"
				showCloseButton={showCloseButton}
				className="basalt-sidebar-drawer max-h-dvh w-[var(--basalt-size-sidebar-width)] max-w-[var(--basalt-size-sidebar-width)] border-r-0 bg-basalt-background p-0 sm:p-0"
				onCloseAutoFocus={(event) => {
					if (returnFocusRef?.current) {
						event.preventDefault();
						returnFocusRef.current.focus();
					}
				}}
			>
				<SheetHeader className="sr-only">
					<SheetTitle>{title}</SheetTitle>
					<SheetDescription>{description}</SheetDescription>
				</SheetHeader>
				<SidebarProvider collapsed={false}>{children}</SidebarProvider>
			</SheetContent>
		</Sheet>
	);
}

export interface ContentIslandProps extends HTMLAttributes<HTMLDivElement> {
	/** Mobile surface treatment; desktop remains an inset L1 island. @default "inset" */
	mobileSurface?: "inset" | "edge-to-edge";
}

export function ContentIsland({
	mobileSurface = "inset",
	className,
	...props
}: ContentIslandProps) {
	return (
		<div
			data-basalt-surface-root=""
			data-basalt-island={mobileSurface}
			className={cn(
				"min-h-0 min-w-0 flex-1 bg-basalt-card text-basalt-card-foreground md:rounded-basalt-island md:p-basalt-layout-lg lg:px-basalt-layout-xl",
				mobileSurface === "inset"
					? "rounded-basalt-lg p-basalt-layout shadow-basalt-card ring-1 ring-basalt-border/40"
					: "md:shadow-basalt-card md:ring-1 md:ring-basalt-border/40",
				className,
			)}
			{...props}
		/>
	);
}
