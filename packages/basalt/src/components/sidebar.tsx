import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import {
	type AnchorHTMLAttributes,
	type ButtonHTMLAttributes,
	Children,
	createContext,
	type ForwardedRef,
	forwardRef,
	type HTMLAttributes,
	isValidElement,
	type MutableRefObject,
	type ReactElement,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	type Ref,
	type RefCallback,
	type RefObject,
	useCallback,
	useContext,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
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
import { Badge, type BadgeTone } from "./badge";
import { Button, type ButtonProps, LinkButton } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "./dialog";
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
export type SidebarDot = boolean | BadgeTone;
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
const SidebarDrawerContext = createContext(false);
const SidebarNavRegistryContext = createContext<((node: HTMLElement | null) => void) | null>(null);
const SidebarTooltipContext = createContext(false);

function SidebarTooltipScope({ children }: { children: ReactNode }) {
	const hasProvider = useContext(SidebarTooltipContext);
	if (hasProvider) {
		return <>{children}</>;
	}
	return (
		<SidebarTooltipContext.Provider value={true}>
			<TooltipProvider>{children}</TooltipProvider>
		</SidebarTooltipContext.Provider>
	);
}

function getRailCollapsed(context: SidebarContextValue | null): boolean {
	return context?.railCollapsed ?? false;
}

function getTooltipSide(context: SidebarContextValue | null): "left" | "right" {
	return context?.side === "right" ? "left" : "right";
}

function hasRenderableContent(node: ReactNode): boolean {
	if (node == null || typeof node === "boolean" || node === "") {
		return false;
	}
	return Children.toArray(node).some((child) => child !== "");
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): (() => void) | undefined {
	if (!ref) return undefined;
	if (typeof ref === "function") {
		const cleanup = ref(value);
		return typeof cleanup === "function" ? cleanup : undefined;
	}
	(ref as MutableRefObject<T | null>).current = value;
	return undefined;
}

function useMergedRef<T>(
	localRef: RefObject<T | null>,
	forwardedRef: ForwardedRef<T> | undefined,
): RefCallback<T> {
	return useCallback(
		(node: T | null) => {
			localRef.current = node;
			const cleanup = assignRef(forwardedRef, node);
			if (cleanup) {
				return () => {
					localRef.current = null;
					cleanup();
				};
			}
			return undefined;
		},
		[localRef, forwardedRef],
	);
}

function extractNodeText(value: ReactNode): string {
	if (typeof value === "string") return value;
	if (typeof value === "number") return String(value);
	if (Array.isArray(value)) return value.map(extractNodeText).join("");
	if (isValidElement<{ children?: ReactNode }>(value)) {
		return extractNodeText(value.props.children);
	}
	return "";
}

function getMonogram(value: ReactNode): string | null {
	const trimmed = extractNodeText(value).trim();
	return trimmed ? Array.from(trimmed)[0].toLocaleUpperCase("en-US") : null;
}

const DOT_TONE_CLASS: Record<BadgeTone, string> = {
	neutral: "bg-basalt-muted-foreground",
	info: "bg-basalt-info-solid",
	success: "bg-basalt-success-solid",
	warning: "bg-basalt-warning-solid",
	danger: "bg-basalt-danger-solid",
};

function resolveDotTone(dot: SidebarDot | undefined): BadgeTone | null {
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
					? "pointer-events-none absolute top-basalt-space-sm end-basalt-space-sm size-basalt-1_5 ring-2 ring-basalt-background"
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
	 * SSR-safe: renders `defaultCollapsed` on the server before reading storage on the client.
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
	const defaultStoredRef = useRef(defaultStored);
	defaultStoredRef.current = defaultStored;
	const store = useMemo(
		() =>
			createPreferenceStore<StoredCollapsed>({
				storageKey: storageKey ?? "",
				defaultValue: defaultStoredRef.current,
				persist,
				isValid: isStoredCollapsed,
				normalize: normalizeStoredCollapsed,
				eventName: "basalt:sidebar-collapsed-change",
			}),
		[storageKey, persist],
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
	const contextValue = useMemo<SidebarContextValue>(
		() => ({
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
		}),
		[resolved, railCollapsed, setCollapsed, side, loading, peek, peeking, overlay, width, setWidth],
	);
	return (
		<SidebarTooltipScope>
			<SidebarContext.Provider value={contextValue}>{children}</SidebarContext.Provider>
		</SidebarTooltipScope>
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
	onResizingChange,
}: {
	side: SidebarSide;
	width: number;
	onWidth: (next: number) => void;
	onResizingChange?: (resizing: boolean) => void;
}) {
	const [resizing, setResizing] = useState(false);
	const cleanupRef = useRef<(() => void) | null>(null);
	useEffect(() => {
		return () => {
			cleanupRef.current?.();
		};
	}, []);
	const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
		cleanupRef.current?.();
		event.preventDefault();
		const target = event.currentTarget;
		try {
			target.setPointerCapture(event.pointerId);
		} catch {
			// Ignore synthetic events without an active pointer capture target.
		}
		setResizing(true);
		onResizingChange?.(true);
		const startX = event.clientX;
		const startWidth = width;
		let frame = 0;
		let latestWidth = startWidth;
		let finished = false;
		const onMove = (move: PointerEvent) => {
			const delta = side === "right" ? startX - move.clientX : move.clientX - startX;
			latestWidth = clampSidebarWidth(startWidth + delta);
			if (!frame) {
				frame = requestAnimationFrame(() => {
					frame = 0;
					onWidth(latestWidth);
				});
			}
		};
		const finish = (flush: boolean) => {
			if (finished) return;
			finished = true;
			if (frame) {
				cancelAnimationFrame(frame);
				frame = 0;
				if (flush) {
					onWidth(latestWidth);
				}
			}
			setResizing(false);
			onResizingChange?.(false);
			target.removeEventListener("pointermove", onMove);
			target.removeEventListener("pointerup", onUp);
			target.removeEventListener("pointercancel", onAbort);
			target.removeEventListener("lostpointercapture", onAbort);
			window.removeEventListener("blur", onAbort);
			cleanupRef.current = null;
		};
		const onUp = () => finish(true);
		const onAbort = () => finish(false);
		cleanupRef.current = onAbort;
		target.addEventListener("pointermove", onMove);
		target.addEventListener("pointerup", onUp);
		target.addEventListener("pointercancel", onAbort);
		target.addEventListener("lostpointercapture", onAbort);
		window.addEventListener("blur", onAbort);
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
				"basalt-touch-target absolute top-0 h-full w-basalt-3 touch-none cursor-col-resize bg-transparent",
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

function useNavOverflow(rootNode: HTMLElement | null, navNode: HTMLElement | null) {
	useEffect(() => {
		if (!rootNode || !navNode) {
			rootNode?.removeAttribute("data-nav-overflow");
			return;
		}
		let frame = 0;
		const measure = () => {
			frame = 0;
			const hasMoreBelow =
				navNode.scrollHeight > navNode.clientHeight + 1 &&
				navNode.scrollTop + navNode.clientHeight < navNode.scrollHeight - 1;
			if (hasMoreBelow) {
				rootNode.setAttribute("data-nav-overflow", "");
			} else {
				rootNode.removeAttribute("data-nav-overflow");
			}
		};
		const schedule = () => {
			if (!frame) {
				frame = requestAnimationFrame(measure);
			}
		};
		measure();
		navNode.addEventListener("scroll", schedule, { passive: true });
		const resizeObserver =
			typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
		resizeObserver?.observe(navNode);
		const mutationObserver =
			typeof MutationObserver !== "undefined" ? new MutationObserver(schedule) : null;
		mutationObserver?.observe(navNode, {
			childList: true,
			subtree: true,
			characterData: true,
			attributes: true,
			attributeFilter: ["class", "style", "hidden", "data-state"],
		});
		return () => {
			if (frame) cancelAnimationFrame(frame);
			navNode.removeEventListener("scroll", schedule);
			resizeObserver?.disconnect();
			mutationObserver?.disconnect();
			rootNode.removeAttribute("data-nav-overflow");
		};
	}, [rootNode, navNode]);
}

export function Sidebar({
	collapsed: collapsedProp,
	resizable = true,
	className,
	children,
	onMouseEnter,
	onMouseLeave,
	style,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	...props
}: SidebarProps) {
	const context = useContext(SidebarContext);
	const inDrawer = useContext(SidebarDrawerContext);
	const [rootNode, setRootNode] = useState<HTMLElement | null>(null);
	const [navNode, setNavNode] = useState<HTMLElement | null>(null);
	const [resizing, setResizing] = useState(false);
	const localFocusRef = useRef<HTMLElement | null>(null);
	const collapsed = context ? context.railCollapsed : (collapsedProp ?? false);
	const side = context?.side ?? "left";
	const overlay = context?.overlay ?? false;
	const width = context?.width ?? SIDEBAR_DEFAULT_WIDTH_PX;
	useNavOverflow(rootNode, navNode);
	const standaloneContext = useMemo<SidebarContextValue | null>(
		() =>
			context
				? null
				: {
						collapsed: Boolean(collapsedProp),
						railCollapsed: Boolean(collapsedProp),
						setCollapsed: () => {},
						side: "left",
						loading: false,
						peek: false,
						peeking: false,
						setPeeking: () => {},
						overlay: false,
						width: SIDEBAR_DEFAULT_WIDTH_PX,
						setWidth: () => {},
						lastFocusRef: localFocusRef,
					},
		[context, collapsedProp],
	);
	const content = context?.loading ? (
		<div
			className="flex flex-col gap-basalt-space-lg px-basalt-layout-lg py-basalt-space-lg"
			role="status"
			aria-live="polite"
		>
			<Skeleton />
			<Skeleton />
			<Skeleton />
		</div>
	) : standaloneContext ? (
		<SidebarContext.Provider value={standaloneContext}>{children}</SidebarContext.Provider>
	) : (
		children
	);
	const body = (
		<SidebarTooltipScope>
			<SidebarNavRegistryContext.Provider value={setNavNode}>
				{content}
			</SidebarNavRegistryContext.Provider>
		</SidebarTooltipScope>
	);
	const resize =
		context && resizable && !collapsed ? (
			<SidebarResize
				side={side}
				width={context.width}
				onWidth={context.setWidth}
				onResizingChange={setResizing}
			/>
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
						data-overlay=""
						data-side={side}
						data-resizing={resizing ? "" : undefined}
						aria-describedby={undefined}
						{...(ariaLabelledBy !== undefined ? { "aria-labelledby": ariaLabelledBy } : {})}
						aria-busy={context.loading || undefined}
						onMouseEnter={onMouseEnter}
						onMouseLeave={onMouseLeave}
						ref={(node) => {
							setRootNode(node);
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
						<DialogTitle className="sr-only">{ariaLabel ?? "Sidebar navigation"}</DialogTitle>
						{body}
						{resize}
					</DialogPrimitive.Content>
				</DialogPortal>
			</Dialog>
		);
	}
	return (
		<aside
			ref={setRootNode}
			data-basalt-sidebar=""
			data-collapsed={collapsed ? "" : undefined}
			data-side={side}
			data-resizing={resizing ? "" : undefined}
			aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Sidebar")}
			aria-labelledby={ariaLabelledBy}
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
			style={!collapsed && !inDrawer ? { width, ...style } : style}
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

export interface SidebarHeaderProps extends HTMLAttributes<HTMLDivElement> {
	/** Row density aligning with `AppHeader`: `"compact"` uses `min-h-basalt-12` (48px), `"default"` uses `min-h-basalt-14` (56px). @default "default" */
	density?: "default" | "compact";
}

export function SidebarHeader({ density = "default", className, ...props }: SidebarHeaderProps) {
	return (
		<div
			data-slot="sidebar-header"
			data-density={density === "compact" ? "compact" : undefined}
			className={cn(
				"flex shrink-0 items-center gap-basalt-row-gap px-basalt-layout-lg",
				density === "compact" ? "min-h-basalt-12" : "min-h-basalt-14",
				className,
			)}
			{...props}
		/>
	);
}

const SIDEBAR_BRAND_LOGO_CLASS =
	"basalt-sidebar-brand-logo [&>a]:flex [&>a]:size-full [&>a]:items-center [&>a]:justify-center [&>a]:no-underline [&>a]:hover:no-underline [&>a>img]:size-full [&>a>svg]:size-full [&>img]:size-full [&>svg]:size-full [&_img]:object-contain";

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
		<SidebarTooltipScope>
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
		</SidebarTooltipScope>
	);
}

type ParsedShortcut = {
	mod: boolean;
	shift: boolean;
	key: string;
	aria: string;
};

function parseShortcut(shortcut: string): ParsedShortcut | null {
	const trimmed = shortcut.trim();
	if (!trimmed) return null;
	if (trimmed === "/") return { mod: false, shift: false, key: "/", aria: "/" };
	const normalized = trimmed.replace(/\s+/g, "").replace(/^⌘\+?/i, "Mod+");
	const parts = normalized.split("+").filter(Boolean);
	if (parts.length < 2) return null;
	const key = parts[parts.length - 1];
	if (key.length !== 1) return null;
	const mods = parts.slice(0, -1).map((part) => part.toLowerCase());
	let mod = false;
	let shift = false;
	for (const m of mods) {
		if (m === "mod" || m === "cmd" || m === "ctrl") {
			mod = true;
		} else if (m === "shift") {
			shift = true;
		} else {
			return null;
		}
	}
	if (!mod) return null;
	const upper = key.toUpperCase();
	const aria = shift
		? `Meta+Shift+${upper} Control+Shift+${upper}`
		: `Meta+${upper} Control+${upper}`;
	return { mod: true, shift, key: key.toLowerCase(), aria };
}

function isEditableTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	const tag = target.tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function isNodeVisible(target: HTMLElement): boolean {
	for (let node: HTMLElement | null = target; node; node = node.parentElement) {
		if (node.hidden || node.hasAttribute("inert") || node.getAttribute("aria-hidden") === "true") {
			return false;
		}
		if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
			const style = window.getComputedStyle(node);
			if (style.display === "none" || style.visibility === "hidden") {
				return false;
			}
		}
	}
	return true;
}

function isShortcutTargetActive(button: HTMLButtonElement): boolean {
	if (button.disabled || !isNodeVisible(button)) return false;
	const modalDialogs = document.querySelectorAll<HTMLElement>(
		'[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog[open]',
	);
	for (const dialog of modalDialogs) {
		if (dialog.dataset.state === "closed" || !isNodeVisible(dialog)) {
			continue;
		}
		if (dialog.tagName === "DIALOG") {
			try {
				if (!dialog.matches(":modal")) continue;
			} catch {
				// Engines without :modal treat open <dialog> elements conservatively as modal.
			}
		}
		if (!dialog.contains(button)) {
			return false;
		}
	}
	return true;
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
	 * Register a document keyboard listener matching `shortcut` (supports `⌘K`, `⌘+K`, `Cmd+K`, `Ctrl+K`, `Mod+K`, optional `Shift+`, or `/`) that clicks this button.
	 * Mount on only one active instance per document; editable fields, IME composition, repeats, hidden/inert buttons, and buttons outside an open modal dialog are ignored.
	 * @default false
	 */
	registerShortcut?: boolean;
}

export function SidebarSearch({
	shortcut = "⌘K",
	registerShortcut = false,
	className,
	children,
	"aria-keyshortcuts": ariaKeyShortcuts,
	...props
}: SidebarSearchProps) {
	const context = useContext(SidebarContext);
	const collapsed = getRailCollapsed(context);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const parsed = registerShortcut ? parseShortcut(shortcut) : null;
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
		const activeShortcut = parseShortcut(shortcut);
		if (!activeShortcut) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.defaultPrevented || event.isComposing || event.repeat) return;
			if (isEditableTarget(event.target)) return;
			if (event.key.toLowerCase() !== activeShortcut.key) return;
			if (event.altKey) return;
			if (activeShortcut.mod) {
				if (!(event.metaKey || event.ctrlKey)) return;
				if (event.shiftKey !== activeShortcut.shift) return;
			} else if (event.metaKey || event.ctrlKey || event.shiftKey) {
				return;
			}
			const button = buttonRef.current;
			if (!button || !isShortcutTargetActive(button)) return;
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
			aria-keyshortcuts={ariaKeyShortcuts ?? parsed?.aria}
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
						: "flex-1 text-start text-basalt-md leading-basalt-row text-basalt-foreground"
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
		<SidebarTooltipScope>
			<Tooltip delayDuration={0} open={collapsed && tooltipOpen} onOpenChange={setTooltipOpen}>
				<TooltipTrigger asChild>{button}</TooltipTrigger>
				{collapsed ? (
					<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
						{children}
						{shortcut ? ` (${shortcut})` : null}
					</TooltipContent>
				) : null}
			</Tooltip>
		</SidebarTooltipScope>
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

type SidebarActionBaseProps = {
	/** Visual emphasis of the sidebar action row. @default "primary" */
	variant?: SidebarActionVariant;
	/** Leading icon centered on the collapsed rail axis. */
	icon?: ReactNode;
	/** Optional trailing keyboard shortcut label (visual only). Hidden when collapsed. */
	shortcut?: string;
	/** Tooltip content shown beside the collapsed icon button. Defaults to `children`. */
	tooltip?: ReactNode;
	/** Visible action label (rendered `sr-only` when collapsed). */
	children: ReactNode;
	/** Additional CSS classes. */
	className?: string;
};

type SidebarActionButtonProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "className" | "disabled"
> &
	SidebarActionBaseProps & {
		disabled?: boolean;
		href?: never;
	};

type SidebarActionLinkProps = Omit<
	AnchorHTMLAttributes<HTMLAnchorElement>,
	"children" | "className" | "href"
> &
	SidebarActionBaseProps & {
		/** Route interpreted by `LinkProvider`; renders as a link instead of a button. */
		href: string;
		disabled?: never;
	};

export type SidebarActionProps = SidebarActionButtonProps | SidebarActionLinkProps;

/**
 * Full-width primary or creation CTA placed near the top of `SidebarNav` (or inside a group).
 * Automatically shrinks to a centered icon button with a tooltip on a collapsed rail while preserving focus identity.
 */
function renderSidebarActionContent(
	collapsed: boolean,
	variant: SidebarActionVariant,
	icon: ReactNode,
	shortcut: string | undefined,
	children: ReactNode,
) {
	const fallbackGlyph = collapsed && !icon ? getMonogram(children) : null;
	return (
		<>
			{icon ? (
				<span
					aria-hidden="true"
					className={cn(SIDEBAR_ICON_SLOT_CLASS, !collapsed && SIDEBAR_ICON_SLOT_EXPANDED_CLASS)}
				>
					{icon}
				</span>
			) : fallbackGlyph ? (
				<span aria-hidden="true" className="text-basalt-sm font-semibold">
					{fallbackGlyph}
				</span>
			) : null}
			<span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate text-start"}>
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
}

export const SidebarAction = forwardRef<HTMLButtonElement | HTMLAnchorElement, SidebarActionProps>(
	function SidebarAction(props, forwardedRef) {
		const context = useContext(SidebarContext);
		const collapsed = getRailCollapsed(context);
		const controlRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
		const mergedRef = useMergedRef<HTMLButtonElement | HTMLAnchorElement>(controlRef, forwardedRef);
		const [tooltipOpen, setTooltipOpen] = useState(false);
		useLayoutEffect(() => {
			setTooltipOpen(collapsed && controlRef.current === document.activeElement);
		}, [collapsed]);

		const variant = props.variant ?? "primary";
		const ariaLabel =
			props["aria-label"] ??
			(collapsed && typeof props.children === "string" ? props.children : undefined);
		const sharedClass = cn(
			BASALT_UI_CLASS,
			NAV_ROW_CLASS,
			FOCUS_INSET,
			SIDEBAR_ROW_CLASS,
			"cursor-pointer font-medium transition-colors basalt-motion no-underline hover:no-underline disabled:pointer-events-none disabled:opacity-50",
			SIDEBAR_ACTION_VARIANT_CLASS[variant],
			collapsed ? "relative w-basalt-control justify-center px-0" : "w-full",
			props.className,
		);
		const inner = renderSidebarActionContent(
			collapsed,
			variant,
			props.icon,
			props.shortcut,
			props.children,
		);
		let control: ReactElement;
		if (props.href !== undefined) {
			const {
				variant: _variant,
				icon: _icon,
				shortcut: _shortcut,
				tooltip: _tooltip,
				className: _className,
				children: _children,
				href,
				...linkProps
			} = props;
			control = (
				<Link
					{...linkProps}
					href={href}
					data-slot="sidebar-action"
					data-variant={variant}
					aria-label={ariaLabel}
					className={sharedClass}
					ref={mergedRef}
				>
					{inner}
				</Link>
			);
		} else {
			const {
				variant: _variant,
				icon: _icon,
				shortcut: _shortcut,
				tooltip: _tooltip,
				className: _className,
				children: _children,
				type = "button",
				...buttonProps
			} = props;
			control = (
				<button
					type={type}
					{...buttonProps}
					data-slot="sidebar-action"
					data-variant={variant}
					aria-label={ariaLabel}
					className={sharedClass}
					ref={mergedRef}
				>
					{inner}
				</button>
			);
		}
		return (
			<SidebarTooltipScope>
				<Tooltip delayDuration={0} open={collapsed && tooltipOpen} onOpenChange={setTooltipOpen}>
					<TooltipTrigger asChild>{control}</TooltipTrigger>
					{collapsed ? (
						<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
							{props.tooltip ?? props.children}
							{props.shortcut ? ` (${props.shortcut})` : null}
						</TooltipContent>
					) : null}
				</Tooltip>
			</SidebarTooltipScope>
		);
	},
) as (
	props:
		| (SidebarActionLinkProps & { ref?: Ref<HTMLAnchorElement> })
		| (SidebarActionButtonProps & { ref?: Ref<HTMLButtonElement> }),
) => ReactElement | null;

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
	/** Tooltip shown on the collapsed rail. Defaults to `label` plus scalar `subtitle`. */
	tooltip?: ReactNode;
}

/**
 * Context switcher trigger (workspace, repository, tenant, or environment).
 * Automatically shrinks to a centered icon button with a tooltip on a collapsed rail while preserving focus identity.
 * Compose with external popover or menu triggers via `<DropdownMenuTrigger asChild><SidebarSwitcher ... /></DropdownMenuTrigger>`.
 */
export const SidebarSwitcher = forwardRef<HTMLButtonElement, SidebarSwitcherProps>(
	function SidebarSwitcher(
		{ icon, label, subtitle, tooltip, type = "button", className, ...props },
		forwardedRef,
	) {
		const context = useContext(SidebarContext);
		const collapsed = getRailCollapsed(context);
		const buttonRef = useRef<HTMLButtonElement | null>(null);
		const mergedRef = useMergedRef(buttonRef, forwardedRef);
		const [tooltipOpen, setTooltipOpen] = useState(false);
		useLayoutEffect(() => {
			setTooltipOpen(collapsed && buttonRef.current === document.activeElement);
		}, [collapsed]);
		const externalExpanded = props["aria-expanded"] === true || props["aria-expanded"] === "true";
		const ariaLabel =
			props["aria-label"] ?? (collapsed && typeof label === "string" ? label : undefined);
		const fallbackGlyph = collapsed && !icon ? getMonogram(label) : null;
		const trigger = (
			<button
				type={type}
				data-slot="sidebar-switcher"
				aria-label={ariaLabel}
				className={cn(
					BASALT_UI_CLASS,
					FOCUS_INSET,
					"flex shrink-0 cursor-pointer items-center gap-basalt-row-gap rounded-basalt-md border border-basalt-border bg-basalt-secondary text-start text-basalt-foreground transition-colors basalt-motion hover:bg-basalt-hover disabled:pointer-events-none disabled:opacity-50",
					collapsed
						? "h-basalt-control w-basalt-control justify-center px-0 py-0"
						: "min-h-basalt-control w-full px-basalt-row-x py-basalt-row-y",
					className,
				)}
				{...props}
				ref={mergedRef}
			>
				{icon ? (
					<span
						className="flex size-basalt-icon-lg shrink-0 items-center justify-center [&>svg]:size-basalt-icon-lg"
						aria-hidden="true"
					>
						{icon}
					</span>
				) : fallbackGlyph ? (
					<span aria-hidden="true" className="text-basalt-sm font-semibold">
						{fallbackGlyph}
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
			</button>
		);
		return (
			<SidebarTooltipScope>
				<Tooltip
					delayDuration={0}
					open={collapsed && !externalExpanded && tooltipOpen}
					onOpenChange={setTooltipOpen}
				>
					<TooltipTrigger asChild>{trigger}</TooltipTrigger>
					{collapsed ? (
						<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
							{tooltip ?? (
								<>
									{label}
									{subtitle != null &&
									(typeof subtitle === "string" || typeof subtitle === "number")
										? ` · ${subtitle}`
										: null}
								</>
							)}
						</TooltipContent>
					) : null}
				</Tooltip>
			</SidebarTooltipScope>
		);
	},
);

export interface SidebarNavProps extends HTMLAttributes<HTMLElement> {}

export function SidebarNav({
	className,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	...props
}: SidebarNavProps) {
	const registerNav = useContext(SidebarNavRegistryContext);
	const highlightRef = useHoverHighlight(registerNav ?? undefined, {
		restoreOnPointerLeave: false,
	});
	return (
		<nav
			ref={highlightRef}
			data-slot="sidebar-nav"
			aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Primary navigation")}
			aria-labelledby={ariaLabelledBy}
			className={cn(
				NAV_LIST_CLASS,
				"basalt-sidebar-nav basalt-scroll-fade-y min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain",
				className,
			)}
			{...props}
		/>
	);
}

export interface SidebarPartitionProps extends HTMLAttributes<HTMLElement> {
	/** Optional tabular item count badge shown beside the partition label. */
	count?: ReactNode;
	/** Optional compact trailing action rendered on the far side of the partition header. */
	action?: ReactNode;
}

function SidebarSectionCount({ id, count }: { id?: string; count: ReactNode }) {
	if (count == null) return null;
	return (
		<span
			id={id}
			data-slot="sidebar-section-count"
			className="basalt-capsule-count shrink-0 rounded-basalt-full bg-basalt-foreground/6 text-basalt-xs font-medium normal-case tracking-normal tabular-nums text-basalt-muted-foreground"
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
	if (getRailCollapsed(context)) {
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

type SidebarCommonRowProps = {
	/** Mark the item as the current page. @default false */
	active?: boolean;
	/** Additional CSS classes. */
	className?: string;
};

type SidebarStructuredIdentity =
	| {
			/** Leading icon placed in the centered rail slot. Enables automatic collapsed icon-rail rendering. */
			icon: ReactNode;
			/** Primary row label. Enables automatic collapsed icon-rail rendering with a tooltip. */
			label?: ReactNode;
	  }
	| {
			/** Leading icon placed in the centered rail slot. Enables automatic collapsed icon-rail rendering. */
			icon?: ReactNode;
			/** Primary row label. Enables automatic collapsed icon-rail rendering with a tooltip. */
			label: ReactNode;
	  };

type SidebarStructuredFields = SidebarStructuredIdentity & {
	/** Optional secondary muted line rendered under `label` when expanded. */
	subtitle?: ReactNode;
	/** Right-aligned tabular count or metric. Hidden on the collapsed rail and appended to the default tooltip unless `loading`. */
	count?: ReactNode;
	/** Emphasis style for `count`. @default "neutral" */
	countTone?: SidebarCountTone;
	/** Optional compact trailing badge slot (pass a `<Badge>` element). Hidden when collapsed. */
	badge?: ReactNode;
	/** Optional trailing keyboard shortcut label (visual only). Hidden when collapsed. */
	shortcut?: string;
	/** Status or unread indicator dot. Repositions to the icon corner when collapsed. */
	dot?: SidebarDot;
	/** Show a spinning loader in the trailing slot (replacing `count`) and mark the row `aria-busy`. */
	loading?: boolean;
	/** Show a subtle trailing external-link indicator (`ArrowUpRight`). Does not set `target` or `rel`. */
	external?: boolean;
	/** Separate row actions rendered as a sibling outside the navigation link/button. Swaps with trailing metadata on hover or focus; always visible on coarse-pointer/touch devices. */
	actions?: ReactNode;
	/** Tooltip shown on the collapsed icon rail. Defaults to `label` (plus scalar `count` when not loading). */
	tooltip?: ReactNode;
	children?: never;
};

type SidebarFreeFields = {
	/** Freeform row content. */
	children?: ReactNode;
	/** Separate row actions rendered as a sibling outside the navigation link/button. */
	actions?: ReactNode;
	icon?: never;
	label?: never;
	subtitle?: never;
	count?: never;
	countTone?: never;
	badge?: never;
	shortcut?: never;
	dot?: never;
	loading?: never;
	external?: never;
	tooltip?: never;
};

type SidebarSlotFields = {
	/** Render the item onto its single enabled child element. */
	asChild: true;
	/** Child element to slot onto. */
	children?: ReactNode;
	disabled?: never;
	href?: never;
	icon?: never;
	label?: never;
	subtitle?: never;
	count?: never;
	countTone?: never;
	badge?: never;
	shortcut?: never;
	dot?: never;
	loading?: never;
	external?: never;
	actions?: never;
	tooltip?: never;
};

type SidebarButtonAttrs = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "className" | "disabled"
>;
type SidebarLinkAttrs = Omit<
	AnchorHTMLAttributes<HTMLAnchorElement>,
	"children" | "className" | "href"
>;

type SidebarStructuredButtonProps = SidebarButtonAttrs &
	SidebarCommonRowProps &
	SidebarStructuredFields & {
		asChild?: false;
		disabled?: boolean;
		href?: never;
	};

type SidebarStructuredLinkProps = SidebarLinkAttrs &
	SidebarCommonRowProps &
	SidebarStructuredFields & {
		/** Application route interpreted by LinkProvider. */
		href: string;
		asChild?: never;
		disabled?: never;
	};

type SidebarFreeButtonProps = SidebarButtonAttrs &
	SidebarCommonRowProps &
	SidebarFreeFields & {
		asChild?: false;
		disabled?: boolean;
		href?: never;
	};

type SidebarFreeLinkProps = SidebarLinkAttrs &
	SidebarCommonRowProps &
	SidebarFreeFields & {
		/** Application route interpreted by LinkProvider. */
		href: string;
		asChild?: never;
		disabled?: never;
	};

type SidebarSlotRowProps = SidebarButtonAttrs & SidebarCommonRowProps & SidebarSlotFields;

export type SidebarItemProps =
	| SidebarStructuredButtonProps
	| SidebarStructuredLinkProps
	| SidebarFreeButtonProps
	| SidebarFreeLinkProps
	| SidebarSlotRowProps;

function rejectDisabledAsChild(props: { asChild?: boolean; disabled?: boolean }) {
	if (props.asChild && props.disabled) {
		throw new Error("Sidebar asChild rows do not support disabled; use a native button row");
	}
}

function renderItemTrailing(props: Partial<SidebarStructuredFields>) {
	const { count, countTone = "neutral", badge, shortcut, dot, loading, external } = props;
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
					className="size-basalt-icon-sm animate-spin motion-reduce:animate-none text-basalt-muted-foreground"
					aria-hidden="true"
				/>
			) : count != null ? (
				<span
					data-slot="sidebar-item-count"
					className={cn(
						"text-basalt-xs tabular-nums",
						countTone === "attention"
							? "basalt-capsule-count rounded-basalt-full bg-basalt-foreground font-medium text-basalt-background"
							: "leading-basalt-tight text-basalt-muted-foreground",
					)}
				>
					{count}
				</span>
			) : null}
			{badge != null ? <span className="shrink-0">{badge}</span> : null}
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

function defaultCollapsedTooltip(props: Partial<SidebarStructuredFields>): ReactNode {
	if (props.tooltip !== undefined) return props.tooltip;
	const base = props.label;
	if (
		!props.loading &&
		props.count != null &&
		(typeof props.count === "string" || typeof props.count === "number")
	) {
		return (
			<>
				{base} <span className="text-basalt-muted-foreground">· {props.count}</span>
			</>
		);
	}
	return base;
}

export const SidebarItem = forwardRef<HTMLElement, SidebarItemProps>(
	function SidebarItem(props, forwardedRef) {
		rejectDisabledAsChild(props);
		const context = useContext(SidebarContext);
		const controlRef = useRef<HTMLElement | null>(null);
		const mergedRef = useMergedRef(controlRef, forwardedRef);
		const isStructured = props.icon != null || props.label != null;
		const collapsed = isStructured && getRailCollapsed(context);
		const hasActions = hasRenderableContent(props.actions);
		const wrapWithActionsRow = hasActions && (isStructured || !collapsed);
		const [tooltipOpen, setTooltipOpen] = useState(false);
		useLayoutEffect(() => {
			setTooltipOpen(collapsed && controlRef.current === document.activeElement);
		}, [collapsed]);

		const active = props.active ?? false;
		const isDisabled = "disabled" in props && Boolean(props.disabled);
		const {
			icon,
			label,
			subtitle,
			count,
			countTone,
			badge,
			shortcut,
			dot,
			loading,
			external,
			actions,
			tooltip: _tooltip,
			active: _active,
			children,
			className,
			...rest
		} = props as SidebarItemProps & Partial<SidebarStructuredFields>;

		const structured = {
			icon,
			label,
			subtitle,
			count,
			countTone,
			badge,
			shortcut,
			dot,
			loading,
			external,
			tooltip: _tooltip,
		};

		const hasAccessibleLabel =
			label != null || rest["aria-label"] != null || rest["aria-labelledby"] != null;
		const fallbackGlyph = collapsed && !icon ? getMonogram(label) : null;
		const content = isStructured ? (
			collapsed ? (
				<>
					{icon ? (
						<span
							aria-hidden={hasAccessibleLabel ? "true" : undefined}
							className={SIDEBAR_ICON_SLOT_CLASS}
						>
							{icon}
						</span>
					) : fallbackGlyph ? (
						<span aria-hidden="true" className="text-basalt-sm font-semibold">
							{fallbackGlyph}
						</span>
					) : label != null ? (
						<span aria-hidden="true" className="size-basalt-1_5 rounded-basalt-full bg-current" />
					) : null}
					<span className="sr-only">{label}</span>
					<SidebarStatusDot dot={dot} corner />
				</>
			) : (
				<>
					{icon ? (
						<span
							aria-hidden={hasAccessibleLabel ? "true" : undefined}
							className={cn(SIDEBAR_ICON_SLOT_CLASS, SIDEBAR_ICON_SLOT_EXPANDED_CLASS)}
						>
							{icon}
						</span>
					) : null}
					<span className="min-w-0 flex-1 text-start">
						{label != null ? <span className="block truncate">{label}</span> : null}
						{subtitle != null ? (
							<span className="block truncate text-basalt-xs font-normal text-basalt-muted-foreground leading-basalt-tight">
								{subtitle}
							</span>
						) : null}
					</span>
					{renderItemTrailing(structured)}
				</>
			)
		) : (
			children
		);

		const ariaLabel =
			rest["aria-label"] ?? (collapsed && typeof label === "string" ? label : undefined);
		const ariaBusy = loading ? true : rest["aria-busy"];
		const rowClass = cn(
			NAV_ITEM_CLASS,
			SIDEBAR_ROW_CLASS,
			collapsed ? "relative w-basalt-control justify-center px-0" : "w-full",
			"text-inherit no-underline hover:no-underline",
			wrapWithActionsRow
				? collapsed
					? "hover:bg-transparent"
					: "flex-1 hover:bg-transparent"
				: className,
		);
		const hoverAttrs = wrapWithActionsRow
			? {}
			: {
					"data-basalt-hover-item": "",
					"data-sidebar-row": "",
					"data-hover-selected": active,
				};

		let element: ReactNode;
		if (typeof props.href === "string") {
			const { href, ...linkProps } = rest as Omit<SidebarLinkAttrs, "href"> & { href: string };
			element = (
				<Link
					{...linkProps}
					href={href}
					aria-current={active ? "page" : undefined}
					aria-busy={ariaBusy}
					aria-label={ariaLabel}
					data-sidebar-item-main={wrapWithActionsRow ? "" : undefined}
					{...hoverAttrs}
					className={rowClass}
					ref={mergedRef}
				>
					{content}
				</Link>
			);
		} else {
			const {
				asChild = false,
				type = "button",
				...buttonProps
			} = rest as SidebarButtonAttrs & {
				asChild?: boolean;
				disabled?: boolean;
			};
			const sharedProps = {
				"aria-current": active ? ("page" as const) : undefined,
				"aria-busy": ariaBusy,
				"aria-label": ariaLabel,
				"data-sidebar-item-main": wrapWithActionsRow ? "" : undefined,
				...hoverAttrs,
				className: rowClass,
			};
			element = asChild ? (
				<Slot {...buttonProps} {...sharedProps} ref={mergedRef}>
					{children}
				</Slot>
			) : (
				<button {...buttonProps} type={type} {...sharedProps} ref={mergedRef}>
					{content}
				</button>
			);
		}

		if (wrapWithActionsRow) {
			const mainControl = isStructured ? (
				<SidebarTooltipScope>
					<Tooltip delayDuration={0} open={collapsed && tooltipOpen} onOpenChange={setTooltipOpen}>
						<TooltipTrigger asChild>{element}</TooltipTrigger>
						{collapsed ? (
							<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
								{defaultCollapsedTooltip(structured)}
							</TooltipContent>
						) : null}
					</Tooltip>
				</SidebarTooltipScope>
			) : (
				element
			);
			return (
				<div
					data-slot="sidebar-item-row"
					data-basalt-hover-item=""
					data-sidebar-row=""
					data-hover-selected={active}
					data-disabled={isDisabled ? "" : undefined}
					data-collapsed={collapsed ? "" : undefined}
					className={cn(
						BASALT_UI_CLASS,
						"basalt-nav-item rounded-basalt-md",
						collapsed && "w-basalt-control",
						className,
					)}
				>
					{mainControl}
					{!collapsed ? <div data-slot="sidebar-item-actions">{actions}</div> : null}
				</div>
			);
		}

		if (!isStructured) {
			return element;
		}

		return (
			<SidebarTooltipScope>
				<Tooltip delayDuration={0} open={collapsed && tooltipOpen} onOpenChange={setTooltipOpen}>
					<TooltipTrigger asChild>{element}</TooltipTrigger>
					{collapsed ? (
						<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
							{defaultCollapsedTooltip(structured)}
						</TooltipContent>
					) : null}
				</Tooltip>
			</SidebarTooltipScope>
		);
	},
) as (
	props:
		| (SidebarStructuredLinkProps & { ref?: Ref<HTMLAnchorElement> })
		| (SidebarStructuredButtonProps & { ref?: Ref<HTMLButtonElement> })
		| (SidebarFreeLinkProps & { ref?: Ref<HTMLAnchorElement> })
		| (SidebarFreeButtonProps & { ref?: Ref<HTMLButtonElement> })
		| (SidebarSlotRowProps & { ref?: Ref<HTMLElement> }),
) => ReactElement | null;

type SidebarIconButtonProps = SidebarButtonAttrs &
	SidebarCommonRowProps & {
		/** Optional corner status or unread indicator dot. */
		dot?: SidebarDot;
		asChild?: false;
		disabled?: boolean;
		href?: never;
		children?: ReactNode;
	};

type SidebarIconLinkProps = SidebarLinkAttrs &
	SidebarCommonRowProps & {
		/** Optional corner status or unread indicator dot. */
		dot?: SidebarDot;
		/** Application route interpreted by LinkProvider. */
		href: string;
		asChild?: never;
		disabled?: never;
		children?: ReactNode;
	};

type SidebarIconSlotProps = SidebarButtonAttrs &
	SidebarCommonRowProps & {
		/** Render onto a single child element. */
		asChild: true;
		disabled?: never;
		href?: never;
		dot?: never;
		children?: ReactNode;
	};

export type SidebarIconItemProps =
	SidebarIconButtonProps | SidebarIconLinkProps | SidebarIconSlotProps;

export function SidebarIconItem(props: SidebarIconItemProps) {
	rejectDisabledAsChild(props);
	const { active = false, dot, children, className, ...rest } = props;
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
		const { href, ...linkProps } = rest as Omit<
			SidebarIconLinkProps,
			"active" | "dot" | "children" | "className"
		>;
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
	} = rest as Omit<
		SidebarIconButtonProps | SidebarIconSlotProps,
		"active" | "dot" | "children" | "className"
	>;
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

type SidebarGroupBaseProps = {
	/**
	 * Section label displayed on the group header.
	 */
	label: ReactNode;
	/**
	 * Optional tabular count badge displayed beside the group label.
	 */
	count?: ReactNode;
	/**
	 * Optional sibling action rendered beside the group trigger.
	 */
	action?: ReactNode;
	/**
	 * Navigation items rendered inside the group.
	 */
	children: ReactNode;
};

type SidebarGroupCollapsibleProps = SidebarGroupBaseProps & {
	/**
	 * Allow collapsing/expanding the group in the expanded layout. On the collapsed rail, items remain rendered regardless of `open`.
	 * @default true
	 */
	collapsible?: true;
	/**
	 * Controlled open state for the expanded layout disclosure.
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
	 * Controls whether the disclosure chevron stays visible or reveals on hover/focus/closed state (always visible on coarse-pointer/touch devices).
	 * @default "always"
	 */
	chevronVisibility?: "always" | "hover";
};

type SidebarGroupStaticProps = SidebarGroupBaseProps & {
	/** Render a static non-collapsible section header. */
	collapsible: false;
	open?: never;
	onOpenChange?: never;
	defaultOpen?: never;
	chevronVisibility?: never;
};

/**
 * Props for `SidebarGroup`. Supports uncontrolled (`defaultOpen`), controlled (`open` / `onOpenChange`), and static (`collapsible={false}`) modes.
 */
export type SidebarGroupProps = SidebarGroupCollapsibleProps | SidebarGroupStaticProps;

export function SidebarGroup(props: SidebarGroupProps) {
	const { label, count, action, children } = props;
	const collapsible = props.collapsible !== false;
	const openProp = collapsible ? props.open : undefined;
	const onOpenChange = collapsible ? props.onOpenChange : undefined;
	const defaultOpen = collapsible ? (props.defaultOpen ?? true) : true;
	const chevronVisibility = collapsible ? (props.chevronVisibility ?? "always") : "always";
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const open = openProp ?? uncontrolledOpen;
	const labelId = useId();
	const countId = useId();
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
	const collapsed = getRailCollapsed(context);
	if (!collapsible) {
		return (
			<div
				data-slot="sidebar-group"
				data-collapsed={collapsed ? "" : undefined}
				className={
					collapsed ? "flex shrink-0 flex-col gap-basalt-nav-gap" : "shrink-0 pt-basalt-layout-sm"
				}
			>
				{!collapsed ? (
					<div className="flex items-center gap-basalt-space-xs">
						<div
							data-slot="sidebar-group-label"
							className="flex min-w-0 flex-1 items-center gap-basalt-space-md px-basalt-row-x py-basalt-row-y text-basalt-xs font-semibold leading-basalt-row tracking-wider text-basalt-muted-foreground uppercase"
						>
							<span className="min-w-0 truncate">{label}</span>{" "}
							<SidebarSectionCount count={count} />
						</div>
						{action ? (
							<div data-slot="sidebar-group-action" className="shrink-0">
								{action}
							</div>
						) : null}
					</div>
				) : null}
				<div className={cn("flex flex-col gap-basalt-nav-gap", !collapsed && "pt-basalt-nav-gap")}>
					{children}
				</div>
			</div>
		);
	}
	return (
		<Collapsible
			open={collapsed ? true : open}
			onOpenChange={setOpen}
			data-slot="sidebar-group"
			data-collapsed={collapsed ? "" : undefined}
			data-chevron={chevronVisibility}
			className={
				collapsed ? "flex shrink-0 flex-col gap-basalt-nav-gap" : "shrink-0 pt-basalt-layout-sm"
			}
		>
			{!collapsed ? (
				<div className="flex items-center gap-basalt-space-xs">
					<CollapsibleTrigger asChild>
						<button
							type="button"
							data-slot="sidebar-group-label"
							aria-labelledby={labelId}
							aria-describedby={count != null ? countId : undefined}
							className={cn(
								"flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-basalt-row-gap rounded-basalt-md px-basalt-row-x py-basalt-row-y text-start text-basalt-xs font-semibold leading-basalt-row tracking-wider text-basalt-muted-foreground uppercase transition-colors basalt-motion hover:text-basalt-foreground",
								FOCUS_INSET,
							)}
						>
							<span className="flex min-w-0 items-center gap-basalt-space-md">
								<span id={labelId} className="min-w-0 truncate">
									{label}
								</span>
								<SidebarSectionCount id={countId} count={count} />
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
			) : null}
			<CollapsibleContent unstyled>
				<div className={cn("flex flex-col gap-basalt-nav-gap", !collapsed && "pt-basalt-nav-gap")}>
					{children}
				</div>
			</CollapsibleContent>
		</Collapsible>
	);
}

export type SidebarGroupActionProps = Omit<ButtonProps, "size">;

/** Compact icon button intended for the `action` slot beside a `SidebarGroup` or `SidebarPartition` label. Inherits all `Button` props except `size`. */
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
	if (getRailCollapsed(context)) {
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

type SidebarCardCommonProps = {
	/** Optional icon shown as a compact rail beacon when the sidebar is collapsed. */
	collapsedIcon?: ReactNode;
	/** Optional status dot displayed on the collapsed icon beacon. */
	dot?: SidebarDot;
	/** Tooltip shown on the collapsed icon beacon. */
	tooltip?: ReactNode;
	/** Additional CSS classes. */
	className?: string;
	/** Card body content. */
	children?: ReactNode;
};

type SidebarCardButtonProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"className" | "children" | "onClick" | "disabled" | "type" | "form"
> &
	SidebarCardCommonProps & {
		disabled?: boolean;
		type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
		form?: string;
		onClick: NonNullable<ButtonHTMLAttributes<HTMLButtonElement>["onClick"]>;
	};

type SidebarCardStaticProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	"className" | "children" | "onClick"
> &
	SidebarCardCommonProps & {
		disabled?: never;
		type?: never;
		form?: never;
		onClick?: never;
	};

export type SidebarCardProps = SidebarCardButtonProps | SidebarCardStaticProps;

/**
 * Compact L2 surface card for runtime status, telemetry, quota, or connection info inside `SidebarFooter` or below `SidebarNav`.
 * Hides on the collapsed rail unless `collapsedIcon` is provided.
 */
export const SidebarCard = forwardRef<HTMLButtonElement | HTMLDivElement, SidebarCardProps>(
	function SidebarCard(props, forwardedRef) {
		const context = useContext(SidebarContext);
		const collapsed = getRailCollapsed(context);
		const controlRef = useRef<HTMLButtonElement | HTMLDivElement | null>(null);
		const mergedRef = useMergedRef<HTMLButtonElement | HTMLDivElement>(controlRef, forwardedRef);
		const [tooltipOpen, setTooltipOpen] = useState(false);
		useLayoutEffect(() => {
			setTooltipOpen(collapsed && controlRef.current === document.activeElement);
		}, [collapsed]);
		const { collapsedIcon, dot, tooltip, className, children, ...rest } = props;
		if (collapsed && !collapsedIcon) return null;
		const tooltipText = extractNodeText(tooltip).trim();
		const ariaLabel = rest["aria-label"] ?? (collapsed && tooltipText ? tooltipText : undefined);
		const interactiveClass = cn(
			BASALT_UI_CLASS,
			collapsed
				? "relative flex h-basalt-control w-basalt-control shrink-0 items-center justify-center rounded-basalt-md border border-basalt-border/60 bg-basalt-secondary text-basalt-foreground [&>svg]:size-basalt-icon-lg"
				: "rounded-basalt-md border border-basalt-border/60 bg-basalt-secondary p-basalt-card-sm text-start text-basalt-sm text-basalt-foreground",
			props.onClick
				? cn(
						FOCUS_INSET,
						"cursor-pointer transition-colors basalt-motion hover:bg-basalt-hover disabled:pointer-events-none disabled:opacity-50",
						!collapsed && "w-full",
					)
				: collapsed && tooltip && FOCUS_INSET,
			className,
		);
		const inner = collapsed ? (
			<>
				{collapsedIcon}
				{!ariaLabel && !rest["aria-labelledby"] && tooltip ? (
					<span className="sr-only">{tooltip}</span>
				) : null}
				<SidebarStatusDot dot={dot} corner />
			</>
		) : (
			children
		);
		if (props.onClick) {
			const button = (
				<button
					type="button"
					{...(rest as Omit<SidebarCardButtonProps, keyof SidebarCardCommonProps>)}
					data-slot="sidebar-card"
					data-collapsed={collapsed ? "" : undefined}
					aria-label={ariaLabel}
					className={interactiveClass}
					ref={mergedRef}
				>
					{inner}
				</button>
			);
			return (
				<SidebarTooltipScope>
					<Tooltip
						delayDuration={0}
						open={collapsed && Boolean(tooltip) && tooltipOpen}
						onOpenChange={setTooltipOpen}
					>
						<TooltipTrigger asChild>{button}</TooltipTrigger>
						{collapsed && tooltip ? (
							<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
								{tooltip}
							</TooltipContent>
						) : null}
					</Tooltip>
				</SidebarTooltipScope>
			);
		}
		const staticRest = rest as Omit<SidebarCardStaticProps, keyof SidebarCardCommonProps>;
		const card = (
			<div
				{...staticRest}
				data-slot="sidebar-card"
				data-collapsed={collapsed ? "" : undefined}
				role={collapsed && tooltip ? (staticRest.role ?? "group") : staticRest.role}
				tabIndex={collapsed && tooltip ? (staticRest.tabIndex ?? 0) : staticRest.tabIndex}
				aria-label={ariaLabel}
				className={interactiveClass}
				ref={mergedRef}
			>
				{inner}
			</div>
		);
		if (!collapsed || !tooltip) return card;
		return (
			<SidebarTooltipScope>
				<Tooltip delayDuration={0}>
					<TooltipTrigger asChild>{card}</TooltipTrigger>
					<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
						{tooltip}
					</TooltipContent>
				</Tooltip>
			</SidebarTooltipScope>
		);
	},
) as {
	(props: SidebarCardButtonProps & { ref?: Ref<HTMLButtonElement> }): ReactElement | null;
	(props: SidebarCardStaticProps & { ref?: Ref<HTMLDivElement> }): ReactElement | null;
	(
		props:
			| (SidebarCardButtonProps & { ref?: Ref<HTMLButtonElement> })
			| (SidebarCardStaticProps & { ref?: Ref<HTMLDivElement> }),
	): ReactElement | null;
};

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

type SidebarUserBaseProps = {
	/** User display name. */
	name: ReactNode;
	/** Secondary identity line (role, team, or session mode). Takes precedence over `email`. */
	subtitle?: ReactNode;
	/** Optional user email or secondary text. */
	email?: ReactNode;
	/** Avatar element slot. */
	avatar?: ReactNode;
	/** Tooltip shown beside the avatar on the collapsed rail. @default name */
	tooltip?: ReactNode;
	/** Additional CSS class name. */
	className?: string;
};

type SidebarUserMenuProps = SidebarUserBaseProps & {
	/**
	 * Account menu items (`DropdownMenuItem`, `DropdownMenuSeparator`, etc.).
	 * Makes the entire user row (and the collapsed rail avatar) a `DropdownMenu` trigger.
	 */
	menu: ReactNode;
	action?: never;
	onSignOut?: never;
	signOutHref?: never;
	signOutDisabled?: never;
	signOutLabel?: never;
};

type SidebarUserIdentityProps = SidebarUserBaseProps & {
	menu?: never;
	/** Trailing action slot (e.g. settings button). Hidden on the collapsed rail. */
	action?: ReactNode;
	/** Renders the standard sign-out icon button (LogOut glyph, top tooltip) after `action` in the expanded row. Hidden on the collapsed rail. */
	onSignOut?: () => void;
	/** Renders the standard sign-out control as a link to this URL (for example a Cloudflare Access logout endpoint). Takes precedence over `onSignOut`. */
	signOutHref?: string;
	/** Disable the sign-out control (for example during an active request or local session without login). @default false */
	signOutDisabled?: boolean;
	/** Accessible name and tooltip of the sign-out control. @default "Sign out" */
	signOutLabel?: string;
};

export type SidebarUserProps = SidebarUserMenuProps | SidebarUserIdentityProps;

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
		href !== undefined && !disabled ? (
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
				onClick={disabled ? undefined : onSignOut}
			>
				{glyph}
			</Button>
		);
	return (
		<SidebarTooltipScope>
			<Tooltip delayDuration={0}>
				<TooltipTrigger asChild>{control}</TooltipTrigger>
				<TooltipContent side="top" sideOffset={6}>
					{label}
				</TooltipContent>
			</Tooltip>
		</SidebarTooltipScope>
	);
}

/**
 * Footer identity row. Inside a collapsed `SidebarProvider` rail (and not peeking) it renders only
 * the avatar, with `tooltip` (default `name`) on hover, so apps do not branch on `collapsed`.
 * Pass `menu` to turn the row (and collapsed avatar) into a stable `DropdownMenu` trigger, or pass
 * `onSignOut` / `signOutHref` for the standard expanded-row sign-out button.
 */
export function SidebarUser(props: SidebarUserProps) {
	const { name, subtitle, email, avatar, tooltip, className } = props;
	const context = useContext(SidebarContext);
	const collapsed = getRailCollapsed(context);
	const secondary = subtitle ?? email;
	const [menuOpen, setMenuOpen] = useState(false);
	const [tooltipOpen, setTooltipOpen] = useState(false);
	const menuOpenRef = useRef(false);
	const suppressTooltipRef = useRef(false);

	const handleMenuOpenChange = useCallback((open: boolean) => {
		const wasOpen = menuOpenRef.current;
		menuOpenRef.current = open;
		setMenuOpen(open);
		if (open || wasOpen) {
			setTooltipOpen(false);
			suppressTooltipRef.current = true;
		}
	}, []);

	if ("menu" in props && hasRenderableContent(props.menu)) {
		const fallbackAvatar = avatar ?? (
			<span
				aria-hidden="true"
				className="flex h-basalt-9 w-basalt-9 shrink-0 items-center justify-center rounded-basalt-full bg-basalt-muted text-basalt-sm font-medium text-basalt-foreground"
			>
				{getMonogram(name) ?? "U"}
			</span>
		);
		const labelText = typeof (tooltip ?? name) === "string" ? String(tooltip ?? name) : "Account";
		const trigger = (
			<button
				type="button"
				data-slot="sidebar-user"
				data-collapsed={collapsed ? "" : undefined}
				aria-label={collapsed ? labelText : undefined}
				onBlur={() => {
					if (!menuOpenRef.current) {
						suppressTooltipRef.current = false;
					}
					setTooltipOpen(false);
				}}
				className={cn(
					BASALT_UI_CLASS,
					FOCUS_INSET,
					"relative isolate flex cursor-pointer items-center text-start transition-colors basalt-motion",
					collapsed
						? "shrink-0 rounded-basalt-full hover:opacity-90"
						: "w-full gap-basalt-space-lg rounded-basalt-md before:pointer-events-none before:absolute before:-inset-basalt-space-sm before:-z-10 before:rounded-basalt-md before:transition-colors hover:before:bg-basalt-hover",
					className,
				)}
			>
				<span data-slot="sidebar-user-avatar" className="inline-flex shrink-0">
					{fallbackAvatar}
				</span>
				{!collapsed ? (
					<>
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
					</>
				) : null}
			</button>
		);
		return (
			<DropdownMenu open={menuOpen} onOpenChange={handleMenuOpenChange}>
				<SidebarTooltipScope>
					<Tooltip
						delayDuration={0}
						open={collapsed && !menuOpen && tooltipOpen}
						onOpenChange={(next) => {
							if (next && (menuOpenRef.current || suppressTooltipRef.current)) {
								setTooltipOpen(false);
								return;
							}
							setTooltipOpen(next);
						}}
					>
						<TooltipTrigger asChild>
							<span
								data-slot="sidebar-user-tooltip-anchor"
								className={collapsed ? "inline-flex shrink-0" : "flex w-full min-w-0"}
								onPointerLeave={() => {
									if (!menuOpenRef.current) {
										suppressTooltipRef.current = false;
									}
								}}
							>
								<DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
							</span>
						</TooltipTrigger>
						{collapsed ? (
							<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
								{tooltip ?? name}
							</TooltipContent>
						) : null}
					</Tooltip>
				</SidebarTooltipScope>
				<DropdownMenuContent
					side={collapsed ? getTooltipSide(context) : "top"}
					align={collapsed ? "end" : "start"}
					sideOffset={8}
					onCloseAutoFocus={() => {
						suppressTooltipRef.current = true;
						setTooltipOpen(false);
					}}
				>
					{props.menu}
				</DropdownMenuContent>
			</DropdownMenu>
		);
	}

	const {
		action,
		onSignOut,
		signOutHref,
		signOutDisabled = false,
		signOutLabel = "Sign out",
	} = props;
	if (collapsed) {
		if (!avatar) return null;
		const labelText = extractNodeText(tooltip ?? name).trim() || "Account";
		return (
			<div
				data-slot="sidebar-user"
				data-collapsed=""
				className={cn("flex items-center", className)}
			>
				<SidebarTooltipScope>
					<Tooltip delayDuration={0}>
						<TooltipTrigger asChild>
							<span
								role="group"
								// biome-ignore lint/a11y/noNoninteractiveTabindex: Collapsed identity avatar exposes tooltip on keyboard focus.
								tabIndex={0}
								data-slot="sidebar-user-avatar"
								aria-label={labelText}
								className={cn(
									BASALT_UI_CLASS,
									FOCUS_INSET,
									"inline-flex shrink-0 rounded-basalt-full",
								)}
							>
								{avatar}
							</span>
						</TooltipTrigger>
						<TooltipContent side={getTooltipSide(context)} sideOffset={8}>
							{tooltip ?? name}
						</TooltipContent>
					</Tooltip>
				</SidebarTooltipScope>
			</div>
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

function isFocusableTargetVisible(node: HTMLElement | null | undefined): node is HTMLElement {
	if (!node?.isConnected) return false;
	const style = window.getComputedStyle(node);
	if (style.display === "none" || style.visibility === "hidden") return false;
	if (typeof node.checkVisibility === "function") {
		return node.checkVisibility();
	}
	return true;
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
	useEffect(() => {
		if (
			!open ||
			!onOpenChange ||
			typeof window === "undefined" ||
			typeof window.matchMedia !== "function"
		) {
			return;
		}
		const mql = window.matchMedia("(min-width: 768px)");
		const onChange = (event: MediaQueryListEvent) => {
			if (event.matches) {
				onOpenChange(false);
			}
		};
		mql.addEventListener("change", onChange);
		return () => mql.removeEventListener("change", onChange);
	}, [open, onOpenChange]);

	return (
		<Sheet open={open} onOpenChange={onOpenChange} modal={modal}>
			<SheetContent
				id={id}
				data-slot="sidebar-drawer"
				side="left"
				showCloseButton={showCloseButton}
				className="basalt-sidebar-drawer max-h-dvh w-[min(calc(var(--basalt-size-sidebar-width)+var(--basalt-safe-left)),100vw)] max-w-[min(calc(var(--basalt-size-sidebar-width)+var(--basalt-safe-left)),100vw)] overflow-hidden border-r-0 bg-basalt-background p-0 sm:p-0"
				onCloseAutoFocus={(event) => {
					if (isFocusableTargetVisible(returnFocusRef?.current)) {
						event.preventDefault();
						returnFocusRef.current.focus();
					}
				}}
			>
				<SheetHeader className="sr-only">
					<SheetTitle>{title}</SheetTitle>
					<SheetDescription>{description}</SheetDescription>
				</SheetHeader>
				<SidebarDrawerContext.Provider value={true}>
					<SidebarProvider collapsed={false}>{children}</SidebarProvider>
				</SidebarDrawerContext.Provider>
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
				BASALT_UI_CLASS,
				"min-h-0 min-w-0 flex-1 bg-basalt-card text-basalt-card-foreground md:rounded-basalt-island md:p-basalt-layout-lg lg:px-basalt-layout-xl",
				mobileSurface === "inset"
					? "rounded-basalt-island p-basalt-layout shadow-basalt-card ring-1 ring-basalt-border/40"
					: "md:shadow-basalt-card md:ring-1 md:ring-basalt-border/40",
				className,
			)}
			{...props}
		/>
	);
}
