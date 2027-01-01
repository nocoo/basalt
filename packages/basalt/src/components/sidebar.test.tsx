import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { type ComponentProps, type ReactNode, type RefObject, useRef, useState } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { LinkProvider } from "../providers/link";
import { Badge } from "./badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "./dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "./sheet";
import {
	ContentIsland,
	SIDEBAR_DEFAULT_WIDTH_PX,
	Sidebar,
	SidebarAction,
	SidebarBrand,
	SidebarCard,
	SidebarDrawer,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupAction,
	SidebarHeader,
	SidebarIconItem,
	type SidebarIconItemProps,
	SidebarItem,
	type SidebarItemProps,
	SidebarNav,
	SidebarPartition,
	SidebarProvider,
	SidebarSearch,
	SidebarSubList,
	SidebarSwitcher,
	SidebarToggle,
	SidebarUser,
	useSidebar,
} from "./sidebar";

describe("Sidebar", () => {
	it("owns one inset boundary across top-level rows, groups and collapsed chrome", () => {
		render(
			<Sidebar>
				<SidebarHeader>Header</SidebarHeader>
				<SidebarNav aria-label="Workspace">
					<SidebarItem>Home</SidebarItem>
					<SidebarGroup label="Recent">
						<SidebarItem>Report</SidebarItem>
					</SidebarGroup>
				</SidebarNav>
				<SidebarFooter>Footer</SidebarFooter>
			</Sidebar>,
		);
		expect(screen.getByRole("navigation")).toHaveClass(
			"basalt-hover-list",
			"basalt-nav-list",
			"basalt-sidebar-nav",
		);
		for (const name of ["Home", "Report"]) {
			expect(screen.getByRole("button", { name })).toHaveClass(
				"px-basalt-row-x",
				"py-basalt-row-y",
				"text-basalt-md",
				"[&>svg:first-child]:size-basalt-icon-lg",
			);
			expect(screen.getByRole("button", { name })).not.toHaveClass("py-basalt-space-lg");
			expect(screen.getByRole("button", { name })).toHaveAttribute("data-basalt-hover-item");
			expect(screen.getByRole("button", { name })).toHaveAttribute("data-sidebar-row");
		}
		const group = screen.getByRole("button", { name: "Recent" });
		expect(group).not.toHaveAttribute("data-basalt-hover-item");
		expect(group).toHaveClass(
			"uppercase",
			"font-semibold",
			"text-basalt-xs",
			"py-basalt-row-y",
			"leading-basalt-row",
		);
		expect(group).not.toHaveClass("py-basalt-space-lg");
		expect(group.closest('[data-slot="sidebar-group"]')).toHaveClass("pt-basalt-layout-sm");
		expect(screen.getByRole("button", { name: "Home" })).toHaveClass("basalt-focus-inset");
		expect(screen.getByText("Header")).toHaveClass("px-basalt-layout-lg");
		expect(screen.getByText("Footer").closest('[data-slot="sidebar-footer"]')).toHaveClass(
			"basalt-sidebar-footer",
			"pt-basalt-space-lg",
			"pb-basalt-layout",
		);
		expect(screen.getByText("Footer").closest('[data-slot="sidebar-footer"]')).not.toHaveClass(
			"px-basalt-nav-inset",
		);
	});

	it("keeps the brand slot fixed while exposing a version badge and action", () => {
		const { container, rerender } = render(
			<SidebarBrand
				logo={
					<span role="img" aria-label="Atlas logo">
						A
					</span>
				}
				name="Atlas"
				version="v1.2.3"
				action={<button type="button">Action</button>}
			/>,
		);
		expect(container.querySelector('[data-slot="sidebar-brand"]')).toBeInTheDocument();
		expect(container.querySelector('[data-slot="sidebar-brand-logo"]')).toHaveClass(
			"basalt-sidebar-brand-logo",
			"[&>img]:size-full",
			"[&>svg]:size-full",
			"[&>a>img]:size-full",
		);
		const brandName = screen.getByText("Atlas");
		expect(brandName).toHaveAttribute("data-slot", "sidebar-brand-name");
		// The badge follows the name instead of being pushed against the action.
		expect(brandName).not.toHaveClass("flex-1");
		expect(brandName.nextElementSibling).toHaveTextContent("v1.2.3");
		const version = screen.getByText("v1.2.3");
		expect(version).toHaveAttribute("data-slot", "sidebar-brand-version");
		expect(version).toHaveClass(
			"basalt-inline",
			"rounded-basalt-full",
			"bg-basalt-foreground/6",
			"text-basalt-muted-foreground",
			"shrink-0",
		);
		expect(container.querySelector('[data-slot="sidebar-brand-action"]')).toHaveClass(
			"basalt-sidebar-brand-action",
		);
		rerender(<SidebarBrand logo="A" name="Atlas" />);
		expect(screen.queryByText("v1.2.3")).not.toBeInTheDocument();
		expect(container.querySelector('[data-slot="sidebar-brand-action"]')).toBeNull();
	});

	it("hides brand copy on the collapsed rail and restores it when expanded or peeking", () => {
		const brand = (
			<SidebarHeader>
				<SidebarBrand logo={<span>A</span>} name="Atlas" version="v3.3.2" />
			</SidebarHeader>
		);
		const { container, rerender } = render(
			<SidebarProvider collapsed={false}>
				<Sidebar>{brand}</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Atlas")).toBeVisible();
		expect(screen.getByText("v3.3.2")).toBeVisible();

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>{brand}</Sidebar>
			</SidebarProvider>,
		);
		expect(container.querySelector("[data-basalt-sidebar]")).toHaveAttribute("data-collapsed");
		expect(container.querySelector('[data-slot="sidebar-brand-copy"]')).toBeInTheDocument();

		rerender(
			<SidebarProvider collapsed={false}>
				<Sidebar>{brand}</Sidebar>
			</SidebarProvider>,
		);
		expect(container.querySelector("[data-basalt-sidebar]")).not.toHaveAttribute("data-collapsed");

		rerender(
			<SidebarProvider collapsed peek>
				<Sidebar>{brand}</Sidebar>
			</SidebarProvider>,
		);
		const sidebar = container.querySelector<HTMLElement>("[data-basalt-sidebar]");
		if (!sidebar) throw new Error("Missing sidebar");
		expect(sidebar).toHaveAttribute("data-collapsed");
		fireEvent.mouseEnter(sidebar);
		expect(sidebar).not.toHaveAttribute("data-collapsed");
		expect(screen.getByText("Atlas")).toBeInTheDocument();
		expect(screen.getByText("v3.3.2")).toBeInTheDocument();
	});

	it("toggles through context with accessible expanded state", () => {
		const onCollapsedChange = vi.fn();
		const onClick = vi.fn();
		render(
			<SidebarProvider onCollapsedChange={onCollapsedChange}>
				<SidebarToggle onClick={onClick} />
			</SidebarProvider>,
		);
		const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
		expect(toggle).toHaveAttribute("aria-expanded", "true");
		expect(toggle).toHaveClass("basalt-action-icon-sm");
		expect(toggle).toHaveAttribute("data-slot", "sidebar-toggle");
		fireEvent.click(toggle);
		expect(onClick).toHaveBeenCalledOnce();
		expect(onCollapsedChange).toHaveBeenCalledWith(true);
		expect(toggle).toHaveAttribute("aria-expanded", "false");
		expect(toggle).toHaveAccessibleName("Expand sidebar");
	});

	it("uses an explicit label on a right-side collapsed toggle", () => {
		render(
			<SidebarProvider defaultCollapsed side="right">
				<SidebarToggle aria-label="Toggle navigation" />
			</SidebarProvider>,
		);
		const toggle = screen.getByRole("button", { name: "Toggle navigation" });
		expect(toggle).toHaveAttribute("aria-expanded", "false");
	});

	it("dismisses a hosting drawer without touching collapse state or showing a tooltip", async () => {
		const onCollapsedChange = vi.fn();
		const onDismiss = vi.fn();
		render(
			<SidebarProvider onCollapsedChange={onCollapsedChange}>
				<SidebarToggle mode="dismiss" onDismiss={onDismiss} />
			</SidebarProvider>,
		);
		const close = screen.getByRole("button", { name: "Close navigation" });
		expect(close).toHaveAttribute("data-slot", "sidebar-toggle");
		expect(close).toHaveAttribute("data-mode", "dismiss");
		expect(close).not.toHaveAttribute("aria-expanded");
		expect(close).toHaveClass("basalt-action-icon-sm");
		act(() => close.focus());
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
		fireEvent.click(close);
		expect(onDismiss).toHaveBeenCalledOnce();
		expect(onCollapsedChange).not.toHaveBeenCalled();
	});

	it("lets a dismiss toggle skip onDismiss when the click is prevented and works without a provider", () => {
		const onDismiss = vi.fn();
		render(
			<SidebarToggle
				mode="dismiss"
				dismissLabel="关闭导航"
				onDismiss={onDismiss}
				onClick={(event) => event.preventDefault()}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "关闭导航" }));
		expect(onDismiss).not.toHaveBeenCalled();
	});

	it("closes an auto-focused drawer on the first Escape in dismiss mode", async () => {
		function Drawer() {
			const [open, setOpen] = useState(true);
			return (
				<Sheet open={open} onOpenChange={setOpen}>
					<SheetContent side="left">
						<SheetTitle>Navigation</SheetTitle>
						<SheetDescription>Drawer</SheetDescription>
						<SidebarToggle mode="dismiss" onDismiss={() => setOpen(false)} />
					</SheetContent>
				</Sheet>
			);
		}
		render(<Drawer />);
		const close = await screen.findByRole("button", { name: "Close navigation" });
		act(() => close.focus());
		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
		fireEvent.keyDown(document.activeElement ?? document, { key: "Escape" });
		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
	});

	it("honors a prevented toggle click and custom labels", () => {
		const onCollapsedChange = vi.fn();
		render(
			<SidebarProvider onCollapsedChange={onCollapsedChange}>
				<SidebarToggle
					expandLabel="Open navigation"
					collapseLabel="Close navigation"
					onClick={(event) => event.preventDefault()}
				/>
			</SidebarProvider>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Close navigation" }));
		expect(onCollapsedChange).not.toHaveBeenCalled();
	});
	it("renders children on the L0 chrome", () => {
		render(<Sidebar>Nav</Sidebar>);
		const nav = screen.getByText("Nav");
		expect(nav.tagName).toBe("ASIDE");
		expect(nav.className).toContain("bg-basalt-background");
		expect(nav.className).not.toContain("border-r");
	});

	it("uses provider collapsed and side", () => {
		render(
			<SidebarProvider defaultCollapsed side="right">
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const nav = screen.getByText("Nav");
		expect(nav.className).toContain("w-basalt-rail");
		expect(nav).toHaveAttribute("data-side", "right");
	});

	it("expands a collapsed rail on peek hover", () => {
		render(
			<SidebarProvider defaultCollapsed peek>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const nav = screen.getByText("Nav");
		expect(nav.className).toContain("w-basalt-rail");
		fireEvent.mouseEnter(nav);
		expect(nav).not.toHaveAttribute("data-collapsed");
		fireEvent.mouseLeave(nav);
		expect(nav).toHaveAttribute("data-collapsed");
	});

	it("shows loading placeholders on the sidebar content column", () => {
		render(
			<SidebarProvider loading>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("Nav")).not.toBeInTheDocument();
		const status = screen.getByRole("status");
		expect(status).toHaveClass("px-basalt-layout-lg", "py-basalt-space-lg");
		expect(status).not.toHaveClass("p-basalt-space-lg");
		expect(status.closest("aside")).toHaveAttribute("aria-busy");
	});

	it("keeps a controlled collapsed value", () => {
		const onCollapsedChange = vi.fn();
		function Toggle() {
			const { collapsed, setCollapsed } = useSidebar();
			return (
				<button type="button" onClick={() => setCollapsed(!collapsed)}>
					Toggle
				</button>
			);
		}
		render(
			<SidebarProvider collapsed onCollapsedChange={onCollapsedChange}>
				<Toggle />
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Nav").className).toContain("w-basalt-rail");
		fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
		expect(onCollapsedChange).toHaveBeenCalledWith(false);
		expect(screen.getByText("Nav").className).toContain("w-basalt-rail");
	});

	it("renders overlay chrome at the overlay layer", () => {
		render(
			<SidebarProvider overlay defaultWidth={300}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const nav = screen.getByRole("dialog", { name: "Sidebar navigation" });
		expect(nav).toHaveAttribute("data-overlay");
		expect(nav).not.toHaveAttribute("aria-describedby");
		expect(nav.className).toContain("fixed");
		expect(nav.className).toContain("z-50");
		expect(nav.className).toContain("shadow-basalt-modal");
		expect(nav).toHaveStyle({ width: "300px" });
	});

	it("hides overlay chrome when collapsed", () => {
		render(
			<SidebarProvider overlay defaultCollapsed>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("Nav")).not.toBeInTheDocument();
	});

	it("forwards overlay hover and restores focus on close", () => {
		const onMouseEnter = vi.fn();
		function Toggle() {
			const { setCollapsed } = useSidebar();
			return (
				<button type="button" onClick={() => setCollapsed(false)}>
					Open
				</button>
			);
		}
		render(
			<SidebarProvider overlay defaultCollapsed>
				<Toggle />
				<Sidebar onMouseEnter={onMouseEnter}>Nav</Sidebar>
			</SidebarProvider>,
		);
		const open = screen.getByRole("button", { name: "Open" });
		open.focus();
		fireEvent.click(open);
		const panel = screen.getByRole("dialog", { name: "Sidebar navigation" });
		fireEvent.mouseEnter(panel);
		expect(onMouseEnter).toHaveBeenCalled();
		fireEvent.keyDown(document, { key: "Escape" });
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("closes a focused generic overlay on the first Escape and restores focus", async () => {
		function Toggle() {
			const { setCollapsed } = useSidebar();
			return (
				<button type="button" onClick={() => setCollapsed(false)}>
					Open
				</button>
			);
		}
		render(
			<SidebarProvider overlay defaultCollapsed>
				<Toggle />
				<Sidebar>
					<SidebarToggle />
				</Sidebar>
			</SidebarProvider>,
		);
		const open = screen.getByRole("button", { name: "Open" });
		open.focus();
		fireEvent.click(open);
		const panel = screen.getByRole("dialog", { name: "Sidebar navigation" });
		await waitFor(() => expect(panel).toHaveFocus());
		fireEvent.keyDown(document, { key: "Escape" });
		await waitFor(() => {
			expect(screen.queryByRole("dialog", { name: "Sidebar navigation" })).not.toBeInTheDocument();
			expect(open).toHaveFocus();
		});
	});

	it("dismisses an active tooltip before its overlay", async () => {
		render(
			<SidebarProvider overlay>
				<Sidebar>
					<SidebarToggle />
				</Sidebar>
			</SidebarProvider>,
		);
		act(() => screen.getByRole("button", { name: "Collapse sidebar" }).focus());
		expect(await screen.findByRole("tooltip")).toBeInTheDocument();
		fireEvent.keyDown(document, { key: "Escape" });
		await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
		expect(screen.getByRole("dialog", { name: "Sidebar navigation" })).toBeInTheDocument();
		fireEvent.keyDown(document, { key: "Escape" });
		await waitFor(() =>
			expect(screen.queryByRole("dialog", { name: "Sidebar navigation" })).not.toBeInTheDocument(),
		);
	});

	it("captures focus when overlay is enabled while expanded", () => {
		let lastFocus: RefObject<HTMLElement | null> | undefined;
		function Probe() {
			const [overlay, setOverlay] = useState(false);
			function Read() {
				lastFocus = useSidebar().lastFocusRef;
				return null;
			}
			return (
				<SidebarProvider overlay={overlay}>
					<Read />
					<button type="button" onClick={() => setOverlay(true)}>
						Focus
					</button>
					<Sidebar>Nav</Sidebar>
				</SidebarProvider>
			);
		}
		render(<Probe />);
		const trigger = screen.getByRole("button", { name: "Focus" });
		trigger.focus();
		fireEvent.click(trigger);
		expect(screen.getByRole("dialog", { name: "Sidebar navigation" })).toBeInTheDocument();
		expect(lastFocus?.current).toBe(trigger);
	});

	it("places overlay chrome on the right edge", () => {
		render(
			<SidebarProvider overlay side="right">
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByRole("dialog", { name: "Sidebar navigation" }).className).toContain(
			"right-0",
		);
	});

	it("places an in-flow rail last when side is right", () => {
		render(
			<SidebarProvider side="right">
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Nav").className).toContain("order-last");
	});

	it("clamps default width to the resize range", () => {
		const { unmount } = render(
			<SidebarProvider defaultWidth={80}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Nav")).toHaveStyle({ width: "180px" });
		expect(screen.getByRole("separator", { name: "Resize sidebar" })).toHaveAttribute(
			"aria-valuenow",
			"180",
		);
		unmount();
		render(
			<SidebarProvider defaultWidth={520}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Nav")).toHaveStyle({ width: "400px" });
	});

	it("allows fixed compositions to opt out without changing provider defaults", () => {
		const { unmount } = render(
			<SidebarProvider>
				<Sidebar resizable={false}>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByRole("separator", { name: "Resize sidebar" })).not.toBeInTheDocument();
		unmount();
		render(
			<SidebarProvider>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByRole("separator", { name: "Resize sidebar" })).toBeInTheDocument();
	});

	it("resizes the expanded rail from the handle with rAF throttling and data-resizing", async () => {
		HTMLElement.prototype.setPointerCapture = vi.fn();
		render(
			<SidebarProvider defaultWidth={260}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const aside = screen.getByRole("complementary", { name: "Sidebar" });
		const handle = screen.getByRole("separator", { name: "Resize sidebar" });
		expect(handle).toHaveClass("touch-none", "basalt-touch-target");
		fireEvent.pointerDown(handle, { clientX: 260, pointerId: 1 });
		expect(aside).toHaveAttribute("data-resizing");
		fireEvent.pointerMove(handle, { clientX: 320 });
		await waitFor(() => expect(aside).toHaveStyle({ width: "320px" }));
		fireEvent.pointerUp(handle);
		expect(aside).not.toHaveAttribute("data-resizing");
	});

	it("shrinks a right-side rail with arrows and clamps width", async () => {
		HTMLElement.prototype.setPointerCapture = vi.fn();
		render(
			<SidebarProvider side="right" defaultWidth={260}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const handle = screen.getByRole("separator", { name: "Resize sidebar" });
		expect(handle.className).toContain("left-0");
		fireEvent.keyDown(handle, { key: "ArrowRight" });
		expect(screen.getByText("Nav")).toHaveStyle({ width: "252px" });
		fireEvent.pointerDown(handle, { clientX: 0, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 500 });
		fireEvent.pointerUp(handle);
		await waitFor(() => {
			expect(Number.parseFloat(screen.getByText("Nav").style.width)).toBeLessThanOrEqual(400);
		});
	});

	it("resizes the rail with arrow keys", () => {
		render(
			<SidebarProvider defaultWidth={260}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const handle = screen.getByRole("separator", { name: "Resize sidebar" });
		fireEvent.keyDown(handle, { key: "ArrowRight" });
		expect(screen.getByText("Nav")).toHaveStyle({ width: "268px" });
		fireEvent.keyDown(handle, { key: "ArrowLeft" });
		expect(screen.getByText("Nav")).toHaveStyle({ width: "260px" });
		fireEvent.keyDown(handle, { key: "Home" });
		expect(screen.getByText("Nav")).toHaveStyle({ width: "260px" });
	});

	it("clears resize listeners on cancel, lostpointercapture, window blur, and unmount", () => {
		HTMLElement.prototype.setPointerCapture = vi.fn();
		const { unmount } = render(
			<SidebarProvider defaultWidth={260}>
				<Sidebar>Nav</Sidebar>
			</SidebarProvider>,
		);
		const aside = screen.getByRole("complementary", { name: "Sidebar" });
		const handle = screen.getByRole("separator", { name: "Resize sidebar" });
		fireEvent.pointerDown(handle, { clientX: 260, pointerId: 1 });
		fireEvent.pointerCancel(handle);
		fireEvent.pointerMove(handle, { clientX: 320 });
		expect(aside).not.toHaveAttribute("data-resizing");
		expect(aside).toHaveStyle({ width: "260px" });

		fireEvent.pointerDown(handle, { clientX: 260, pointerId: 2 });
		expect(aside).toHaveAttribute("data-resizing");
		fireEvent(handle, new Event("lostpointercapture"));
		expect(aside).not.toHaveAttribute("data-resizing");

		fireEvent.pointerDown(handle, { clientX: 260, pointerId: 3 });
		expect(aside).toHaveAttribute("data-resizing");
		fireEvent(window, new Event("blur"));
		expect(aside).not.toHaveAttribute("data-resizing");

		fireEvent.pointerDown(handle, { clientX: 260, pointerId: 4 });
		unmount();
		fireEvent(window, new Event("blur"));
	});

	it("throws useSidebar outside a provider", () => {
		expect(() => render(<Sidebar>Nav</Sidebar>)).not.toThrow();
		expect(() => {
			function Probe() {
				useSidebar();
				return null;
			}
			render(<Probe />);
		}).toThrow(/SidebarProvider/);
	});

	it("collapses to the icon rail", () => {
		render(<Sidebar collapsed>Nav</Sidebar>);
		expect(screen.getByText("Nav").className).toContain("w-basalt-rail");
	});

	it("marks the active item", () => {
		render(<SidebarItem active>Dashboard</SidebarItem>);
		expect(screen.getByRole("button", { name: "Dashboard" })).toHaveAttribute(
			"data-hover-selected",
			"true",
		);
		expect(screen.getByRole("button", { name: "Dashboard" })).toHaveAttribute(
			"aria-current",
			"page",
		);
	});

	it("renders router-backed and asChild sidebar links", () => {
		function RouterLink({ href, ...props }: { href: string; children?: ReactNode }) {
			return <a href={`/app${href}`} {...props} />;
		}
		render(
			<LinkProvider render={RouterLink}>
				<SidebarItem href="/home" active target="_blank">
					Home
				</SidebarItem>
				<SidebarItem asChild>
					<a href="/settings">Settings</a>
				</SidebarItem>
				<SidebarIconItem href="/mail" aria-label="Mail">
					M
				</SidebarIconItem>
				<SidebarIconItem asChild aria-label="Account">
					<a href="/account">A</a>
				</SidebarIconItem>
			</LinkProvider>,
		);
		const home = screen.getByRole("link", { name: "Home" });
		expect(home).toHaveAttribute("href", "/app/home");
		expect(home).toHaveAttribute("target", "_blank");
		expect(home).toHaveAttribute("data-basalt-hover-item");
		expect(home).toHaveAttribute("aria-current", "page");
		expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
		expect(screen.getByRole("link", { name: "Mail" })).toHaveAttribute("href", "/app/mail");
		expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
	});

	it("rejects disabled asChild rows at the type and runtime boundaries", () => {
		type DisabledItemSlot = {
			asChild: true;
			disabled: true;
			children: ReactNode;
		} extends SidebarItemProps
			? true
			: false;
		type DisabledIconSlot = {
			asChild: true;
			disabled: true;
			children: ReactNode;
		} extends SidebarIconItemProps
			? true
			: false;
		expectTypeOf<DisabledItemSlot>().toEqualTypeOf<false>();
		expectTypeOf<DisabledIconSlot>().toEqualTypeOf<false>();

		const invalid = {
			asChild: true,
			disabled: true,
			children: <a href="/account">Account</a>,
		} as unknown as SidebarItemProps;
		expect(() => render(<SidebarItem {...invalid} />)).toThrow(/native button row/);
		expect(() => SidebarIconItem(invalid as unknown as SidebarIconItemProps)).toThrow(
			/native button row/,
		);
	});

	it("toggles a nav group", () => {
		render(
			<SidebarGroup label="Blocks">
				<SidebarItem>Dashboard</SidebarItem>
			</SidebarGroup>,
		);
		const trigger = screen.getByRole("button", { name: "Blocks" });
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		fireEvent.click(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "false");
	});

	it("renders the search trigger", () => {
		render(<SidebarSearch>Search</SidebarSearch>);
		const search = screen.getByRole("button", { name: /Search/ });
		expect(search).toHaveAttribute("data-slot", "sidebar-search");
		expect(search).toHaveClass(
			"basalt-sidebar-row",
			"w-full",
			"text-basalt-md",
			"leading-basalt-row",
			"[&>svg:first-child]:size-basalt-icon-lg",
		);
		expect(screen.getByText("Search")).toHaveClass("text-basalt-md", "leading-basalt-row");
		expect(search.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
		expect(screen.getByText("⌘K")).toHaveClass("text-basalt-xs");
	});

	it("renders one accessible icon search with a tooltip while collapsed", async () => {
		const onClick = vi.fn();
		render(
			<SidebarProvider defaultCollapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarSearch onClick={onClick}>Search</SidebarSearch>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const search = screen.getByRole("button", { name: "Search (⌘K)" });
		expect(search).toHaveClass("basalt-sidebar-row", "w-basalt-control", "justify-center");
		expect(search).toHaveAttribute("data-basalt-hover-item");
		expect(search.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
		expect(screen.queryByText("⌘K")).not.toBeInTheDocument();
		fireEvent.click(search);
		expect(onClick).toHaveBeenCalledOnce();
		act(() => search.focus());
		expect(await screen.findByRole("tooltip")).toHaveTextContent("Search (⌘K)");
	});

	it("does not carry an expanded hover into the collapsed search tooltip", async () => {
		function HoverThenCollapse() {
			const { collapsed, setCollapsed } = useSidebar();
			return (
				<>
					<button type="button" onClick={() => setCollapsed(!collapsed)}>
						Toggle collapse
					</button>
					<Sidebar>
						<SidebarNav>
							<SidebarSearch>Search</SidebarSearch>
						</SidebarNav>
					</Sidebar>
				</>
			);
		}
		render(
			<SidebarProvider>
				<HoverThenCollapse />
			</SidebarProvider>,
		);
		const search = screen.getByRole("button", { name: /Search/ });
		const pointer = (type: "pointermove" | "pointerout") => {
			// React derives onPointerLeave from a bubbling pointerout to an outside target.
			const event = new MouseEvent(type, { bubbles: true, relatedTarget: document.body });
			Object.defineProperty(event, "pointerType", { value: "mouse" });
			act(() => {
				search.dispatchEvent(event);
			});
		};
		// Pointer crosses the expanded search row on its way to the collapse toggle.
		pointer("pointermove");
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 20));
		});
		pointer("pointerout");
		fireEvent.click(screen.getByRole("button", { name: "Toggle collapse" }));
		expect(screen.getByRole("button", { name: "Search (⌘K)" })).toBe(search);
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 50));
		});
		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
		// A real hover in the collapsed rail still opens it.
		pointer("pointermove");
		expect(await screen.findByRole("tooltip")).toHaveTextContent("Search (⌘K)");
	});

	it("preserves search focus and DOM identity across collapse and peek transitions", async () => {
		function SearchTransitions() {
			const { collapsed, setCollapsed } = useSidebar();
			return (
				<>
					<button type="button" onClick={() => setCollapsed(!collapsed)}>
						Toggle collapse
					</button>
					<Sidebar>
						<SidebarNav>
							<SidebarSearch>Search</SidebarSearch>
						</SidebarNav>
					</Sidebar>
				</>
			);
		}
		const { container } = render(
			<SidebarProvider peek>
				<SearchTransitions />
			</SidebarProvider>,
		);
		const sidebar = container.querySelector<HTMLElement>("[data-basalt-sidebar]");
		const toggle = screen.getByRole("button", { name: "Toggle collapse" });
		const search = screen.getByRole("button", { name: /Search/ });
		const icon = search.querySelector("svg");
		if (!sidebar || !icon) throw new Error("Missing sidebar search transition fixture");

		act(() => search.focus());
		fireEvent.click(toggle);
		expect(screen.getByRole("button", { name: "Search (⌘K)" })).toBe(search);
		expect(search.querySelector("svg")).toBe(icon);
		expect(search).toHaveFocus();
		expect(await screen.findByRole("tooltip")).toHaveTextContent("Search (⌘K)");

		fireEvent.mouseEnter(sidebar);
		expect(screen.getByRole("button", { name: /Search/ })).toBe(search);
		expect(search.querySelector("svg")).toBe(icon);
		expect(search).toHaveFocus();
		expect(search).not.toHaveAttribute("data-basalt-hover-item");

		fireEvent.mouseLeave(sidebar);
		expect(screen.getByRole("button", { name: "Search (⌘K)" })).toBe(search);
		expect(search.querySelector("svg")).toBe(icon);
		expect(search).toHaveFocus();
		expect(await screen.findByRole("tooltip")).toHaveTextContent("Search (⌘K)");

		fireEvent.click(toggle);
		expect(screen.getByRole("button", { name: /Search/ })).toBe(search);
		expect(search.querySelector("svg")).toBe(icon);
		expect(search).toHaveFocus();
	});

	it("keeps destination rows compact without a fixed height", () => {
		render(<SidebarItem>Home</SidebarItem>);
		const row = screen.getByRole("button", { name: "Home" });
		expect(row).toHaveClass("py-basalt-row-y", "leading-basalt-row", "min-h-basalt-control");
		expect(row).not.toHaveClass("py-basalt-space-lg");
		expect(row.className.split(/\s+/)).not.toContain("h-basalt-14");
	});

	it("keeps collapsed icon items on the centered rail slot", () => {
		render(<SidebarIconItem aria-label="Mail">Mail</SidebarIconItem>);
		const button = screen.getByRole("button", { name: "Mail" });
		expect(button).toHaveClass(
			"py-basalt-row-y",
			"min-h-basalt-control",
			"leading-basalt-row",
			"w-basalt-control",
			"justify-center",
		);
		expect(button).not.toHaveClass("w-full");
		expect(button).not.toHaveClass("py-basalt-space-lg");
	});

	it("toggles SidebarIconItem inactive and active classes and forwards button props", () => {
		const { rerender } = render(
			<SidebarIconItem className="rail-item" title="Open mail">
				Mail
			</SidebarIconItem>,
		);
		const button = screen.getByRole("button", { name: "Mail" });
		expect(button).toHaveAttribute("title", "Open mail");
		expect(button).toHaveClass("rail-item");
		expect(button).toHaveAttribute("data-hover-selected", "false");
		expect(button).toHaveAttribute("data-basalt-hover-item");
		rerender(
			<SidebarIconItem active className="rail-item" title="Open mail">
				Mail
			</SidebarIconItem>,
		);
		expect(button).toHaveAttribute("data-hover-selected", "true");
		expect(button).toHaveAttribute("aria-current", "page");
		expect(button).toHaveClass("basalt-nav-item");
		expect(button).toHaveClass("rail-item");
	});

	it("collapses SidebarUser to its avatar with a rail tooltip", async () => {
		const { rerender } = render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							email="ada@hexly.ai"
							avatar={<span>AV</span>}
							action={<button type="button">Menu</button>}
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("AV")).toBeInTheDocument();
		expect(screen.queryByText("ada@hexly.ai")).toBeNull();
		expect(screen.queryByRole("button", { name: "Menu" })).toBeNull();
		const user = screen.getByText("AV").closest('[data-slot="sidebar-user"]');
		expect(user).toHaveAttribute("data-collapsed");
		const trigger = screen.getByText("AV").closest('[data-slot="sidebar-user-avatar"]');
		if (!trigger) throw new Error("Missing collapsed avatar trigger");
		expect(trigger).toHaveAttribute("role", "group");
		expect(trigger).toHaveAttribute("tabindex", "0");
		expect(trigger).toHaveClass("basalt-focus", "basalt-focus-inset");
		expect(trigger).toHaveAccessibleName("Ada");
		const event = new MouseEvent("pointermove", { bubbles: true });
		Object.defineProperty(event, "pointerType", { value: "mouse" });
		act(() => {
			trigger.dispatchEvent(event);
		});
		expect(await screen.findByRole("tooltip")).toHaveTextContent("Ada");
		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser name="Ada" tooltip="Ada (owner)" />
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("AV")).toBeNull();
		expect(document.querySelector('[data-slot="sidebar-user"]')).toBeNull();
	});

	it("shows the full SidebarUser row while a collapsed rail peeks", () => {
		const { container } = render(
			<SidebarProvider collapsed peek>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							email="ada@hexly.ai"
							avatar={<span>AV</span>}
							tooltip="Ada (owner)"
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("ada@hexly.ai")).toBeNull();
		const sidebar = container.querySelector<HTMLElement>("[data-basalt-sidebar]");
		if (!sidebar) throw new Error("Missing sidebar");
		fireEvent.mouseEnter(sidebar);
		expect(screen.getByText("ada@hexly.ai")).toBeInTheDocument();
		expect(screen.getByText("Ada")).toBeInTheDocument();
		expect(screen.queryByText("Ada (owner)")).toBeNull();
		expect(screen.getByText("AV").closest('[data-slot="sidebar-user"]')).not.toHaveAttribute(
			"data-collapsed",
		);
	});

	it("renders SidebarUser slots and drops email when omitted", () => {
		const { rerender, container } = render(
			<SidebarUser
				name="Ada"
				email="ada@hexly.ai"
				avatar={<span>AV</span>}
				action={<button type="button">Menu</button>}
				className="user-shell"
			/>,
		);
		expect(container.firstElementChild).toHaveClass("user-shell");
		expect(screen.getByText("Ada")).toBeInTheDocument();
		expect(screen.getByText("ada@hexly.ai")).toBeInTheDocument();
		expect(screen.getByText("AV")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
		rerender(
			<SidebarUser
				name="Ada"
				avatar={<span>AV</span>}
				action={<button type="button">Menu</button>}
				className="user-shell"
			/>,
		);
		expect(screen.getByText("Ada")).toBeInTheDocument();
		expect(screen.queryByText("ada@hexly.ai")).toBeNull();
		expect(screen.getByText("AV")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
	});

	it("renders the standard SidebarUser sign-out button with a top tooltip", async () => {
		const onSignOut = vi.fn();
		render(
			<SidebarUser
				name="Ada"
				avatar={<span>AV</span>}
				action={<button type="button">Menu</button>}
				onSignOut={onSignOut}
			/>,
		);
		const signOut = screen.getByRole("button", { name: "Sign out" });
		expect(signOut).toHaveAttribute("data-slot", "sidebar-user-sign-out");
		expect(signOut).toHaveAttribute("type", "button");
		expect(signOut.querySelector("svg.lucide-log-out")).not.toBeNull();
		const menu = screen.getByRole("button", { name: "Menu" });
		expect(menu.compareDocumentPosition(signOut) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		fireEvent.click(signOut);
		expect(onSignOut).toHaveBeenCalledTimes(1);
		const event = new MouseEvent("pointermove", { bubbles: true });
		Object.defineProperty(event, "pointerType", { value: "mouse" });
		act(() => {
			signOut.dispatchEvent(event);
		});
		const tooltip = await screen.findByRole("tooltip");
		expect(tooltip).toHaveTextContent("Sign out");
		expect(document.querySelector('[data-side="top"]')).not.toBeNull();
	});

	it("renders SidebarUser sign-out as a link with a custom label", () => {
		const onSignOut = vi.fn();
		render(
			<SidebarUser
				name="Ada"
				avatar={<span>AV</span>}
				signOutHref="/cdn-cgi/access/logout"
				onSignOut={onSignOut}
				signOutLabel="退出登录"
			/>,
		);
		const link = screen.getByRole("link", { name: "退出登录" });
		expect(link).toHaveAttribute("href", "/cdn-cgi/access/logout");
		expect(link).toHaveAttribute("data-slot", "sidebar-user-sign-out");
		expect(screen.queryByRole("button", { name: "退出登录" })).toBeNull();
	});

	it("hides the SidebarUser sign-out on the collapsed rail and omits it by default", () => {
		const { rerender } = render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser name="Ada" avatar={<span>AV</span>} onSignOut={() => {}} />
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("AV")).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
		rerender(<SidebarUser name="Ada" avatar={<span>AV</span>} />);
		expect(document.querySelector('[data-slot="sidebar-user-sign-out"]')).toBeNull();
	});

	it.each([
		["~390px (Sheet p-basalt-card / 16px)", 390],
		["≥640px sm (Sheet sm:p-basalt-card-lg / 24px)", 640],
	])(
		"merges zero padding utilities over SheetContent side padding at %s",
		(_label, viewportWidth) => {
			// Viewport width is for scenario labeling; jsdom does not evaluate @media.
			// Regression was utilities-layer card padding beating components-layer
			// `.basalt-sidebar-drawer { padding: 0 }`. We assert cn/tailwind-merge
			// drops `p-basalt-card` and `sm:p-basalt-card-lg` from the dialog class list.
			Object.defineProperty(window, "innerWidth", {
				configurable: true,
				writable: true,
				value: viewportWidth,
			});
			render(
				<SidebarDrawer open>
					<Sidebar resizable={false}>
						<SidebarNav aria-label="Main">
							<SidebarItem>Home</SidebarItem>
						</SidebarNav>
					</Sidebar>
				</SidebarDrawer>,
			);
			const dialog = screen.getByRole("dialog", { name: "Navigation" });
			expect(dialog.className).toContain("basalt-sidebar-drawer");
			expect(dialog.className).toContain("p-0");
			expect(dialog.className).toContain("sm:p-0");
			expect(dialog.className).toContain("overflow-hidden");
			expect(dialog.className).toContain(
				"w-[min(calc(var(--basalt-size-sidebar-width)+var(--basalt-safe-left)),100vw)]",
			);
			expect(dialog.className).toContain(
				"max-w-[min(calc(var(--basalt-size-sidebar-width)+var(--basalt-safe-left)),100vw)]",
			);
			expect(dialog.className).toContain("border-r-0");
			expect(dialog.className).toContain("bg-basalt-background");
			expect(dialog.className).not.toMatch(/\bp-basalt-card\b/);
			expect(dialog.className).not.toContain("sm:p-basalt-card-lg");
			expect(dialog.className).not.toMatch(/\bw-basalt-80\b/);
			expect(dialog.className).not.toMatch(/\bborder-r\b(?!-0)/);
			const aside = dialog.querySelector<HTMLElement>("aside[data-basalt-sidebar]");
			expect(aside).not.toBeNull();
			expect(aside?.style.width).toBe("");
		},
	);

	it("closes SidebarDrawer automatically when crossing into the desktop breakpoint", () => {
		let listener: ((event: MediaQueryListEvent) => void) | null = null;
		const originalMatchMedia = window.matchMedia;
		Object.defineProperty(window, "matchMedia", {
			configurable: true,
			writable: true,
			value: (query: string) => ({
				matches: false,
				media: query,
				onchange: null,
				addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
					listener = cb;
				},
				removeEventListener: vi.fn(),
				addListener: vi.fn(),
				removeListener: vi.fn(),
				dispatchEvent: vi.fn(),
			}),
		});
		try {
			const onOpenChange = vi.fn();
			render(
				<SidebarDrawer open onOpenChange={onOpenChange}>
					<Sidebar resizable={false}>
						<SidebarNav aria-label="Main">
							<SidebarItem>Home</SidebarItem>
						</SidebarNav>
					</Sidebar>
				</SidebarDrawer>,
			);
			expect(listener).not.toBeNull();
			act(() => {
				listener?.({ matches: true } as MediaQueryListEvent);
			});
			expect(onOpenChange).toHaveBeenCalledWith(false);
		} finally {
			Object.defineProperty(window, "matchMedia", {
				configurable: true,
				writable: true,
				value: originalMatchMedia,
			});
		}
	});

	it("opens and closes SidebarDrawer with accessible name, forced expansion and focus return", async () => {
		function Shell() {
			const [open, setOpen] = useState(false);
			const menuButton = useRef<HTMLButtonElement>(null);
			return (
				<>
					<button ref={menuButton} type="button" onClick={() => setOpen(true)}>
						Open menu
					</button>
					<SidebarDrawer
						open={open}
						onOpenChange={setOpen}
						id="mobile-navigation"
						returnFocusRef={menuButton}
						description="Primary navigation"
					>
						<Sidebar resizable={false}>
							<SidebarHeader>
								<SidebarBrand
									logo={<span>A</span>}
									name="Atlas"
									action={<SidebarToggle mode="dismiss" onDismiss={() => setOpen(false)} />}
								/>
							</SidebarHeader>
							<SidebarNav aria-label="Main">
								<SidebarItem>Home</SidebarItem>
							</SidebarNav>
						</Sidebar>
					</SidebarDrawer>
				</>
			);
		}
		render(<Shell />);
		const menu = screen.getByRole("button", { name: "Open menu" });
		fireEvent.click(menu);
		const dialog = await screen.findByRole("dialog", { name: "Navigation" });
		expect(dialog).toHaveAttribute("id", "mobile-navigation");
		expect(dialog).toHaveAttribute("data-slot", "sidebar-drawer");
		expect(dialog.className).toContain("basalt-sidebar-drawer");
		expect(document.querySelector("[data-basalt-sidebar]")).not.toHaveAttribute("data-collapsed");
		expect(SIDEBAR_DEFAULT_WIDTH_PX).toBe(240);
		expect(
			(document.querySelector("[data-basalt-sidebar]") as HTMLElement | null)?.style.width,
		).toBe("");
		expect(screen.getByText("Atlas")).toBeVisible();
		expect(screen.getByText("Home")).toBeVisible();
		expect(screen.getByText("Primary navigation").closest(".sr-only")).not.toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Close navigation" }));
		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(menu).toHaveFocus();
	});

	it("keeps the footer pinned and contains nav overscroll", () => {
		render(
			<Sidebar>
				<SidebarNav>Items</SidebarNav>
				<SidebarFooter>User</SidebarFooter>
			</Sidebar>,
		);
		expect(screen.getByText("Items").className).toContain("overscroll-y-contain");
		expect(screen.getByText("User").className).toContain("shrink-0");
	});

	it("hides partition and group labels while preserving group items when collapsed", () => {
		render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarPartition>Workspace</SidebarPartition>
						<SidebarGroup label="Delivery" defaultOpen={false}>
							<SidebarIconItem href="/projects">
								<span>Projects</span>
							</SidebarIconItem>
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("Workspace")).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Delivery" })).not.toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
	});

	it("renders an optional sibling action beside the expanded group trigger", () => {
		render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarGroup
							label="Actions"
							action={<a href="/ui/overview/action">Actions overview</a>}
						>
							<SidebarItem href="/ui/button">Button</SidebarItem>
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const trigger = screen.getByRole("button", { name: "Actions" });
		const link = screen.getByRole("link", { name: "Actions overview" });
		expect(trigger).not.toContainElement(link);
		expect(link).toHaveAttribute("href", "/ui/overview/action");
	});
});

describe("ContentIsland", () => {
	it("floats the panel with a corner shadow", () => {
		render(<ContentIsland>Body</ContentIsland>);
		const island = screen.getByText("Body");
		expect(island.className).toContain("shadow-basalt-card");
		expect(island.className).toContain("ring-1");
		expect(island.className).toContain("ring-basalt-border/40");
		expect(island.className).toContain("rounded-basalt-island");
		expect(island.className).toContain("md:rounded-basalt-island");
		expect(island).toHaveAttribute("data-basalt-island", "inset");
		expect(island).toHaveClass(
			"p-basalt-layout",
			"md:p-basalt-layout-lg",
			"lg:px-basalt-layout-xl",
		);
	});
	it("keeps the surface root without mobile inset chrome", () => {
		render(<ContentIsland mobileSurface="edge-to-edge">Read</ContentIsland>);
		const island = screen.getByText("Read");
		expect(island).toHaveAttribute("data-basalt-surface-root");
		expect(island).toHaveAttribute("data-basalt-island", "edge-to-edge");
		expect(island).not.toHaveAttribute("mobileSurface");
		expect(island).not.toHaveClass("p-basalt-layout", "rounded-basalt-island", "ring-1");
		expect(island).toHaveClass(
			"md:p-basalt-layout-lg",
			"lg:px-basalt-layout-xl",
			"md:rounded-basalt-island",
		);
	});
});

describe("Sidebar extracted controls and fixes", () => {
	it("persists uncontrolled collapsed state with storageKey and handles legacy values", () => {
		const key = "basalt-test-sidebar-collapsed";
		window.localStorage.setItem(key, "1");
		function Probe() {
			const { collapsed, railCollapsed, setCollapsed } = useSidebar();
			return (
				<button type="button" onClick={() => setCollapsed(!collapsed)}>
					{collapsed ? "collapsed" : "expanded"}:{railCollapsed ? "rail" : "full"}
				</button>
			);
		}
		const { unmount } = render(
			<SidebarProvider storageKey={key}>
				<Probe />
			</SidebarProvider>,
		);
		const btn = screen.getByRole("button");
		expect(btn).toHaveTextContent("collapsed:rail");
		fireEvent.click(btn);
		expect(btn).toHaveTextContent("expanded:full");
		expect(window.localStorage.getItem(key)).toBe("false");
		unmount();

		window.localStorage.setItem(key, "invalid");
		render(
			<SidebarProvider storageKey={key} defaultCollapsed={false}>
				<Probe />
			</SidebarProvider>,
		);
		expect(screen.getByRole("button")).toHaveTextContent("expanded:full");
		window.localStorage.removeItem(key);
	});

	it("hides the inherited Sheet close button in SidebarDrawer by default and allows opt-in", async () => {
		const { rerender } = render(
			<SidebarDrawer open>
				<Sidebar resizable={false}>
					<SidebarHeader>
						<SidebarBrand
							logo={<span>B</span>}
							name="Basalt"
							action={<SidebarToggle mode="dismiss" />}
						/>
					</SidebarHeader>
				</Sidebar>
			</SidebarDrawer>,
		);
		expect(
			document.querySelector('[data-slot="sidebar-drawer"] > [data-slot="sheet-close"]'),
		).toBeNull();
		rerender(
			<SidebarDrawer open showCloseButton>
				<Sidebar resizable={false}>
					<SidebarNav>Body</SidebarNav>
				</Sidebar>
			</SidebarDrawer>,
		);
		await waitFor(() =>
			expect(
				document.querySelector('[data-slot="sidebar-drawer"] > [data-slot="sheet-close"]'),
			).not.toBeNull(),
		);
	});

	it("keeps SidebarPartition and SidebarGroup visible while a collapsed rail peeks", () => {
		render(
			<SidebarProvider defaultCollapsed peek>
				<Sidebar>
					<SidebarNav>
						<SidebarPartition count={3} action={<button type="button">+</button>}>
							Workspace
						</SidebarPartition>
						<SidebarGroup label="Projects" count={2}>
							<SidebarItem icon={<span>I</span>} label="Inbox" />
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("Workspace")).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Projects" })).not.toBeInTheDocument();
		const aside = document.querySelector("[data-basalt-sidebar]");
		if (!aside) throw new Error("expected sidebar aside");
		fireEvent.mouseEnter(aside);
		expect(screen.getByText("Workspace")).toBeVisible();
		expect(screen.getByText("3")).toHaveAttribute("data-slot", "sidebar-section-count");
		const projectsTrigger = screen.getByRole("button", { name: /Projects/ });
		expect(projectsTrigger).toBeVisible();
		const countBadge = screen.getByText("2");
		expect(countBadge).toHaveAttribute("data-slot", "sidebar-section-count");
		expect(countBadge.parentElement).toContainElement(screen.getByText("Projects"));
		expect(
			countBadge.parentElement?.querySelector('[data-slot="sidebar-group-chevron"]'),
		).toBeNull();
		fireEvent.mouseLeave(aside);
		expect(screen.queryByText("Workspace")).not.toBeInTheDocument();
	});

	it("supports controlled open state, static mode, hover chevron, and SidebarGroupAction", () => {
		const onOpenChange = vi.fn();
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarGroup
							label="Saved"
							open={false}
							onOpenChange={onOpenChange}
							chevronVisibility="hover"
							count={4}
							action={<SidebarGroupAction aria-label="Add saved">+</SidebarGroupAction>}
						>
							<SidebarItem label="Hidden child" />
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("Hidden child")).not.toBeInTheDocument();
		const trigger = screen.getByRole("button", { name: /Saved/ });
		expect(trigger.closest('[data-slot="sidebar-group"]')).toHaveAttribute("data-chevron", "hover");
		fireEvent.click(trigger);
		expect(onOpenChange).toHaveBeenCalledWith(true);
		expect(screen.getByRole("button", { name: "Add saved" })).toHaveAttribute(
			"data-slot",
			"sidebar-group-action-button",
		);
		rerender(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarGroup
							label="Static"
							collapsible={false}
							count={5}
							action={<SidebarGroupAction aria-label="Static action">+</SidebarGroupAction>}
						>
							<SidebarItem label="Always visible" />
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Static")).toBeVisible();
		expect(screen.getByText("5")).toBeVisible();
		expect(screen.getByText("Always visible")).toBeVisible();
		expect(screen.queryByRole("button", { name: /Static$/ })).not.toBeInTheDocument();
	});

	it("registers global keyboard shortcuts in SidebarSearch when registerShortcut is enabled", () => {
		const onClick = vi.fn();
		render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarSearch shortcut="⌘K" registerShortcut onClick={onClick}>
							Search
						</SidebarSearch>
						<input aria-label="Field" />
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		fireEvent.keyDown(document, { key: "k", metaKey: true });
		expect(onClick).toHaveBeenCalledTimes(1);
		fireEvent.keyDown(document, { key: "k", ctrlKey: true });
		expect(onClick).toHaveBeenCalledTimes(2);
		fireEvent.keyDown(document, { key: "k", altKey: true, metaKey: true });
		expect(onClick).toHaveBeenCalledTimes(2);

		const onSlash = vi.fn();
		render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarSearch shortcut="/" registerShortcut onClick={onSlash}>
							Find
						</SidebarSearch>
						<input aria-label="Typing" />
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		fireEvent.keyDown(screen.getByRole("textbox", { name: "Typing" }), { key: "/" });
		expect(onSlash).not.toHaveBeenCalled();
		fireEvent.keyDown(document, { key: "/" });
		expect(onSlash).toHaveBeenCalledTimes(1);
	});

	it("renders structured SidebarItem adornments, sibling actions, and auto-collapses with tooltip and dot", async () => {
		const onAction = vi.fn();
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarItem
							href="/inbox"
							icon={<span>I</span>}
							label="Inbox"
							subtitle="Team queue"
							count={6}
							countTone="attention"
							badge={<Badge tone="info">Beta</Badge>}
							shortcut="⌘J"
							dot="success"
							external
							active
							actions={
								<button type="button" onClick={onAction}>
									More
								</button>
							}
						/>
						<SidebarItem icon={<span>S</span>} label="Syncing" count={12} loading />
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const row = document.querySelector('[data-slot="sidebar-item-row"]');
		if (!row) throw new Error("expected sidebar item row");
		const link = screen.getByRole("link", { name: /Inbox/ });
		const more = screen.getByRole("button", { name: "More" });
		expect(row).toHaveAttribute("data-hover-selected", "true");
		expect(link).not.toContainElement(more);
		expect(screen.getByText("Team queue")).toBeVisible();
		expect(screen.getByText("6")).toHaveClass("bg-basalt-foreground");
		expect(screen.getByText("Beta")).toBeVisible();
		expect(screen.getByText("⌘J")).toBeVisible();
		expect(document.querySelector('[data-slot="sidebar-status-dot"]')).toHaveAttribute(
			"data-tone",
			"success",
		);
		fireEvent.click(more);
		expect(onAction).toHaveBeenCalledTimes(1);
		expect(screen.queryByText("12")).not.toBeInTheDocument();

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarItem
							href="/inbox"
							icon={<span>I</span>}
							label="Inbox"
							count={6}
							dot="warning"
							actions={<button type="button">More</button>}
						/>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const collapsedLink = screen.getByRole("link", { name: "Inbox" });
		expect(collapsedLink).toHaveClass("w-basalt-control");
		expect(screen.queryByRole("button", { name: "More" })).not.toBeInTheDocument();
		expect(collapsedLink.querySelector('[data-slot="sidebar-status-dot"]')).toHaveAttribute(
			"data-tone",
			"warning",
		);
		fireEvent.focus(collapsedLink);
		const tip = await screen.findByRole("tooltip");
		expect(tip).toHaveTextContent("Inbox · 6");
	});

	it("preserves SidebarItem data-slot, handles empty actions, and keeps sibling actions enabled when main is disabled", () => {
		const onAction = vi.fn();
		const canEdit = false;
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarItem data-slot="consumer-item" href="/a">
							Alpha
						</SidebarItem>
						<SidebarItem
							icon={<span>B</span>}
							label="Beta"
							count={4}
							actions={canEdit && <button type="button">Edit</button>}
						/>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByRole("link", { name: "Alpha" })).toHaveAttribute(
			"data-slot",
			"consumer-item",
		);
		expect(document.querySelector('[data-slot="sidebar-item-actions"]')).toBeNull();
		expect(screen.getByText("4")).toBeVisible();

		rerender(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarItem
							icon={<span>C</span>}
							label="Gamma"
							disabled
							actions={
								<button type="button" onClick={onAction}>
									Inspect
								</button>
							}
						/>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByRole("button", { name: "Gamma" })).toBeDisabled();
		const inspect = screen.getByRole("button", { name: "Inspect" });
		fireEvent.click(inspect);
		expect(onAction).toHaveBeenCalledTimes(1);
	});

	it("keeps DOM identity and focus across collapse for SidebarItem, SidebarAction, SidebarSwitcher, and SidebarGroup", () => {
		const { rerender } = render(
			<SidebarProvider collapsed={false}>
				<Sidebar>
					<SidebarNav>
						<SidebarSwitcher icon={<span>W</span>} label="Acme" />
						<SidebarAction icon={<span>+</span>}>Create</SidebarAction>
						<SidebarGroup label="Docs">
							<SidebarItem icon={<span>D</span>} label="Guide" />
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const guide = screen.getByRole("button", { name: "Guide" });
		guide.focus();
		expect(guide).toHaveFocus();
		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarSwitcher icon={<span>W</span>} label="Acme" />
						<SidebarAction icon={<span>+</span>}>Create</SidebarAction>
						<SidebarGroup label="Docs">
							<SidebarItem icon={<span>D</span>} label="Guide" />
						</SidebarGroup>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const collapsedGuide = screen.getByRole("button", { name: "Guide" });
		expect(collapsedGuide).toBe(guide);
		expect(collapsedGuide).toHaveFocus();
	});

	it("propagates standalone Sidebar collapsed state, monogram fallbacks, and outer switcher menu trigger", async () => {
		const onSelect = vi.fn();
		render(
			<Sidebar collapsed>
				<SidebarNav>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<SidebarSwitcher label="North" />
						</DropdownMenuTrigger>
						<DropdownMenuContent>
							<DropdownMenuItem onSelect={onSelect}>West</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<SidebarAction>Create</SidebarAction>
					<SidebarGroup label="Hidden">
						<SidebarItem label="Reports" />
					</SidebarGroup>
				</SidebarNav>
			</Sidebar>,
		);
		expect(screen.queryByRole("button", { name: "Hidden" })).not.toBeInTheDocument();
		const switcher = screen.getByRole("button", { name: "North" });
		expect(switcher).toHaveTextContent("N");
		expect(screen.getByRole("button", { name: "Create" })).toHaveTextContent("C");
		expect(screen.getByRole("button", { name: "Reports" })).toHaveTextContent("R");
		fireEvent.pointerDown(switcher, { button: 0 });
		fireEvent.click(switcher);
		const west = await screen.findByRole("menuitem", { name: "West" });
		fireEvent.click(west);
		expect(onSelect).toHaveBeenCalledTimes(1);
	});

	it("forwards link attributes on SidebarAction and guards storageKey changes and shortcuts", () => {
		const keyA = "basalt-test-key-a";
		const keyB = "basalt-test-key-b";
		window.localStorage.setItem(keyA, "true");
		window.localStorage.setItem(keyB, "false");
		function StateProbe() {
			const { collapsed } = useSidebar();
			return <span data-testid="state">{String(collapsed)}</span>;
		}
		const { rerender } = render(
			<SidebarProvider storageKey={keyA}>
				<StateProbe />
			</SidebarProvider>,
		);
		expect(screen.getByTestId("state")).toHaveTextContent("true");
		rerender(
			<SidebarProvider storageKey={keyB}>
				<StateProbe />
			</SidebarProvider>,
		);
		expect(screen.getByTestId("state")).toHaveTextContent("false");
		window.localStorage.removeItem(keyA);
		window.localStorage.removeItem(keyB);

		const onSearch = vi.fn();
		render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarAction href="https://example.com" target="_blank" rel="noopener">
							Docs
						</SidebarAction>
						<SidebarSearch shortcut="⌘+K" registerShortcut onClick={onSearch}>
							Search
						</SidebarSearch>
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const actionLink = screen.getByRole("link", { name: "Docs" });
		expect(actionLink).toHaveAttribute("target", "_blank");
		expect(actionLink).toHaveAttribute("rel", "noopener");
		expect(screen.getByRole("button", { name: /Search/ })).toHaveAttribute(
			"aria-keyshortcuts",
			"Meta+K Control+K",
		);
		fireEvent.keyDown(document, { key: "k", metaKey: true, repeat: true });
		expect(onSearch).not.toHaveBeenCalled();
	});

	it("suppresses signOutHref navigation when disabled and preserves menu trigger without avatar", async () => {
		const onSignOut = vi.fn();
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser name="Ada" signOutHref="/logout" signOutDisabled />
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByRole("link", { name: "Sign out" })).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Sign out" })).toBeDisabled();

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							menu={<DropdownMenuItem onSelect={onSignOut}>Sign out</DropdownMenuItem>}
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const trigger = screen.getByRole("button", { name: "Ada" });
		fireEvent.pointerDown(trigger, { button: 0 });
		fireEvent.click(trigger);
		expect(await screen.findByRole("menuitem", { name: "Sign out" })).toBeVisible();
	});

	it("renders SidebarAction, SidebarSwitcher, SidebarSubList, and SidebarCard across expanded and collapsed states", async () => {
		const onAction = vi.fn();
		const onCard = vi.fn();
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarNav>
						<SidebarSwitcher icon={<span>W</span>} label="Acme" subtitle="Production" />
						<SidebarAction icon={<span>+</span>} variant="dashed" shortcut="⌘N" onClick={onAction}>
							New item
						</SidebarAction>
						<SidebarSubList>
							<SidebarItem label="Sub" />
						</SidebarSubList>
					</SidebarNav>
					<SidebarFooter>
						<SidebarCard
							collapsedIcon={<span>R</span>}
							dot="success"
							tooltip="Runtime healthy"
							onClick={onCard}
						>
							Healthy
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByRole("button", { name: /Acme/ })).toHaveAttribute(
			"data-slot",
			"sidebar-switcher",
		);
		expect(screen.getByText("Production")).toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: /New item/ }));
		expect(onAction).toHaveBeenCalledTimes(1);
		expect(document.querySelector('[data-slot="sidebar-sub-list"]')).toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: "Healthy" }));
		expect(onCard).toHaveBeenCalledTimes(1);

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarSwitcher icon={<span>W</span>} label="Acme" subtitle="Production" />
						<SidebarAction icon={<span>+</span>} href="/new" shortcut="⌘N">
							New item
						</SidebarAction>
						<SidebarSubList>
							<SidebarItem label="Sub" />
						</SidebarSubList>
					</SidebarNav>
					<SidebarFooter>
						<SidebarCard
							collapsedIcon={<span>R</span>}
							dot="success"
							tooltip="Runtime healthy"
							onClick={onCard}
						>
							Healthy
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(document.querySelector('[data-slot="sidebar-sub-list"]')).toBeNull();
		const actionLink = screen.getByRole("link", { name: "New item" });
		expect(actionLink).toHaveAttribute("href", "/new");
		fireEvent.focus(screen.getByRole("button", { name: "Acme" }));
		expect(await screen.findByRole("tooltip")).toHaveTextContent("Acme · Production");
		const beacon = screen.getByRole("button", { name: "Runtime healthy" });
		expect(beacon).toHaveAttribute("data-collapsed");
		expect(beacon.querySelector('[data-slot="sidebar-status-dot"]')).toHaveAttribute(
			"data-tone",
			"success",
		);
	});

	it("forwards DOM attributes and keyboard focusability on collapsed SidebarCard", () => {
		render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarCard id="runtime-card" collapsedIcon={<span>R</span>} tooltip="Healthy">
							Status info
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const card = document.getElementById("runtime-card");
		expect(card).toHaveAttribute("data-slot", "sidebar-card");
		expect(card).toHaveAttribute("role", "group");
		expect(card).toHaveAttribute("tabindex", "0");
		expect(card).toHaveClass("basalt-focus", "basalt-focus-inset");
	});

	it("renders SidebarCard as a static div or hides it when collapsed without collapsedIcon", () => {
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarFooter>
						<SidebarCard>Status info</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Status info")).toHaveAttribute("data-slot", "sidebar-card");
		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarCard>Status info</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByText("Status info")).not.toBeInTheDocument();
		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarCard collapsedIcon={<span>R</span>}>Status info</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(document.querySelector('[data-slot="sidebar-card"]')).toHaveAttribute("data-collapsed");
	});

	it("supports SidebarUser subtitle, signOutDisabled, and expanded/collapsed account menu", async () => {
		const onSignOut = vi.fn();
		const { rerender } = render(
			<SidebarProvider>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							subtitle="Admin"
							email="ada@example.com"
							onSignOut={onSignOut}
							signOutDisabled
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.getByText("Admin")).toBeVisible();
		expect(screen.queryByText("ada@example.com")).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Sign out" })).toBeDisabled();

		rerender(
			<SidebarProvider>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							subtitle="Admin"
							avatar={<span>AV</span>}
							menu={<DropdownMenuItem onSelect={onSignOut}>Sign out</DropdownMenuItem>}
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const trigger = screen.getByRole("button", { name: /Ada/ });
		fireEvent.pointerDown(trigger, { button: 0 });
		fireEvent.click(trigger);
		const menuItem = await screen.findByRole("menuitem", { name: "Sign out" });
		fireEvent.click(menuItem);
		expect(onSignOut).toHaveBeenCalledTimes(1);

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							subtitle="Admin"
							avatar={<span>AV</span>}
							menu={<DropdownMenuItem onSelect={onSignOut}>Sign out</DropdownMenuItem>}
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const avatarButton = screen.getByRole("button", { name: "Ada" });
		fireEvent.pointerDown(avatarButton, { button: 0 });
		fireEvent.click(avatarButton);
		expect(await screen.findByRole("menuitem", { name: "Sign out" })).toBeVisible();
	});

	it("marks Sidebar with data-nav-overflow when SidebarNav has content below the fold", async () => {
		render(
			<SidebarProvider>
				<Sidebar>
					<SidebarHeader>Brand</SidebarHeader>
					<SidebarNav>
						<SidebarItem label="Top" />
					</SidebarNav>
					<SidebarFooter>Footer</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const aside = document.querySelector("[data-basalt-sidebar]");
		const header = document.querySelector('[data-slot="sidebar-header"]');
		const nav = screen.getByRole("navigation", { name: "Primary navigation" });
		if (!aside || !header) throw new Error("expected sidebar aside and header");
		expect(header).toHaveClass("min-h-basalt-14");
		Object.defineProperty(nav, "scrollHeight", { configurable: true, value: 600 });
		Object.defineProperty(nav, "clientHeight", { configurable: true, value: 300 });
		Object.defineProperty(nav, "scrollTop", { configurable: true, writable: true, value: 0 });
		fireEvent.scroll(nav);
		await waitFor(() => expect(aside).toHaveAttribute("data-nav-overflow"));
		Object.defineProperty(nav, "scrollTop", { configurable: true, writable: true, value: 300 });
		fireEvent.scroll(nav);
		await waitFor(() => expect(aside).not.toHaveAttribute("data-nav-overflow"));
	});

	it("supports compact SidebarHeader density and overridable landmark labels", () => {
		render(
			<Sidebar aria-label="Workspace sidebar">
				<SidebarHeader density="compact">Compact Brand</SidebarHeader>
				<SidebarNav aria-label="Workspace nav">
					<SidebarItem label="Overview" />
				</SidebarNav>
			</Sidebar>,
		);
		expect(screen.getByRole("complementary", { name: "Workspace sidebar" })).toBeInTheDocument();
		expect(screen.getByRole("navigation", { name: "Workspace nav" })).toBeInTheDocument();
		const header = document.querySelector('[data-slot="sidebar-header"]');
		expect(header).toHaveAttribute("data-density", "compact");
		expect(header).toHaveClass("min-h-basalt-12");
	});

	it("renders a corner dot on SidebarIconItem", () => {
		render(
			<SidebarIconItem dot="danger" aria-label="Alerts">
				<span>A</span>
			</SidebarIconItem>,
		);
		const btn = screen.getByRole("button", { name: "Alerts" });
		expect(btn.querySelector('[data-slot="sidebar-status-dot"]')).toHaveAttribute(
			"data-tone",
			"danger",
		);
	});

	it("forwards and merges refs on SidebarSwitcher, SidebarAction, and SidebarItem", async () => {
		const switcherRef = { current: null as HTMLButtonElement | null };
		const actionRef = { current: null as HTMLButtonElement | null };
		const itemRef = { current: null as HTMLButtonElement | null };
		render(
			<SidebarProvider>
				<Sidebar>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<SidebarSwitcher ref={switcherRef} label="Workspace" />
						</DropdownMenuTrigger>
						<DropdownMenuContent>
							<DropdownMenuItem>Switch</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<SidebarAction ref={actionRef}>Create</SidebarAction>
					<SidebarNav>
						<SidebarItem ref={itemRef} label="Inbox" />
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const switcher = screen.getByRole("button", { name: "Workspace" });
		expect(switcherRef.current).toBe(switcher);
		expect(actionRef.current).toBe(screen.getByRole("button", { name: "Create" }));
		expect(itemRef.current).toBe(screen.getByRole("button", { name: "Inbox" }));
		fireEvent.pointerDown(switcher, { button: 0 });
		fireEvent.click(switcher);
		expect(await screen.findByRole("menuitem", { name: "Switch" })).toBeVisible();
		fireEvent.keyDown(document, { key: "Escape" });
		await waitFor(() => expect(switcher).toHaveFocus());
	});

	it("keeps Ctrl+K active when a non-modal Popover is open", () => {
		const onSearch = vi.fn();
		render(
			<SidebarProvider>
				<Sidebar>
					<SidebarSearch registerShortcut shortcut="Ctrl+K" onClick={onSearch} />
				</Sidebar>
				<Popover defaultOpen modal={false}>
					<PopoverTrigger asChild>
						<button type="button">Filter</button>
					</PopoverTrigger>
					<PopoverContent>Non-modal filter</PopoverContent>
				</Popover>
			</SidebarProvider>,
		);
		expect(screen.getByRole("dialog")).toHaveTextContent("Non-modal filter");
		fireEvent.keyDown(document, { key: "k", ctrlKey: true });
		expect(onSearch).toHaveBeenCalledTimes(1);
	});

	it("derives monogram for non-string labels and preserves icon-only names and aria-busy", () => {
		render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarItem label={<b>Reports</b>} />
						<SidebarItem icon={<span aria-label="Settings icon" />} />
						<SidebarItem label="Sync" aria-busy="true" />
					</SidebarNav>
				</Sidebar>
			</SidebarProvider>,
		);
		const reports = screen.getByRole("button", { name: "Reports" });
		expect(reports).toHaveTextContent("R");
		const iconOnly = screen.getByLabelText("Settings icon");
		expect(iconOnly.closest('[aria-hidden="true"]')).toBeNull();
		expect(screen.getByRole("button", { name: "Sync" })).toHaveAttribute("aria-busy", "true");
	});

	it("preserves focus across standalone Sidebar, SidebarItem with actions, and clickable SidebarCard collapse", () => {
		const { rerender } = render(
			<Sidebar collapsed={false}>
				<SidebarNav>
					<SidebarItem label="Standalone" />
				</SidebarNav>
			</Sidebar>,
		);
		const standalone = screen.getByRole("button", { name: "Standalone" });
		standalone.focus();
		rerender(
			<Sidebar collapsed>
				<SidebarNav>
					<SidebarItem label="Standalone" />
				</SidebarNav>
			</Sidebar>,
		);
		expect(standalone).toHaveFocus();

		const cardClick = vi.fn();
		const { rerender: rerenderProvider } = render(
			<SidebarProvider collapsed={false}>
				<Sidebar>
					<SidebarNav>
						<SidebarItem label="Projects" actions={<button type="button" aria-label="More" />} />
					</SidebarNav>
					<SidebarFooter>
						<SidebarCard
							collapsedIcon={<span>S</span>}
							tooltip={<span>Sync ready</span>}
							onClick={cardClick}
						>
							Status
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const projects = screen.getByRole("button", { name: "Projects" });
		projects.focus();
		rerenderProvider(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarItem label="Projects" actions={<button type="button" aria-label="More" />} />
					</SidebarNav>
					<SidebarFooter>
						<SidebarCard
							collapsedIcon={<span>S</span>}
							tooltip={<span>Sync ready</span>}
							onClick={cardClick}
						>
							Status
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(projects).toHaveFocus();
		const card = screen.getByRole("button", { name: "Sync ready" });
		rerenderProvider(
			<SidebarProvider collapsed={false}>
				<Sidebar>
					<SidebarNav>
						<SidebarItem label="Projects" actions={<button type="button" aria-label="More" />} />
					</SidebarNav>
					<SidebarFooter>
						<SidebarCard
							collapsedIcon={<span>S</span>}
							tooltip={<span>Sync ready</span>}
							onClick={cardClick}
						>
							Status
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		card.focus();
		rerenderProvider(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarNav>
						<SidebarItem label="Projects" actions={<button type="button" aria-label="More" />} />
					</SidebarNav>
					<SidebarFooter>
						<SidebarCard
							collapsedIcon={<span>S</span>}
							tooltip={<span>Sync ready</span>}
							onClick={cardClick}
						>
							Status
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(card).toHaveFocus();
	});

	it("rejects empty structured SidebarItem and disabled static SidebarCard at compile time", () => {
		// @ts-expect-error structured row requires icon or label
		const _emptyCount: SidebarItemProps = { count: 1 };
		void _emptyCount;
		render(
			<SidebarCard>
				{/* @ts-expect-error static SidebarCard does not accept disabled */}
				<SidebarCard disabled>Static</SidebarCard>
			</SidebarCard>,
		);
	});

	it("treats menu={false} and menu={null} as identity mode and isolates SidebarUser tooltip/menu states", async () => {
		const { rerender } = render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser name="Ada" avatar={<span>AV</span>} menu={false} />
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByRole("button", { name: "Ada" })).not.toBeInTheDocument();

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser name="Ada" avatar={<span>AV</span>} menu={null} />
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		expect(screen.queryByRole("button", { name: "Ada" })).not.toBeInTheDocument();

		rerender(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarFooter>
						<SidebarUser
							name="Ada"
							avatar={<span>AV</span>}
							menu={<DropdownMenuItem>Profile</DropdownMenuItem>}
						/>
					</SidebarFooter>
				</Sidebar>
			</SidebarProvider>,
		);
		const userBtn = screen.getByRole("button", { name: "Ada" });
		fireEvent.pointerDown(userBtn, { button: 0 });
		fireEvent.click(userBtn);
		expect(await screen.findByRole("menuitem", { name: "Profile" })).toBeVisible();
		expect(userBtn).toHaveAttribute("data-state", "open");
		fireEvent.keyDown(document, { key: "Escape" });
		await waitFor(() => expect(userBtn).toHaveFocus());
		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
	});

	it("preserves discriminated union passthrough, branch refs, dynamic card tooltip name, and hidden modal ignoring", () => {
		function ActionWrap(props: ComponentProps<typeof SidebarAction>) {
			return <SidebarAction {...props} />;
		}
		function CardWrap(props: ComponentProps<typeof SidebarCard>) {
			return <SidebarCard {...props} />;
		}
		function ItemWrap(props: ComponentProps<typeof SidebarItem>) {
			return <SidebarItem {...props} />;
		}
		function StatusLabel() {
			return <span>Cluster healthy</span>;
		}
		const buttonRef = { current: null as HTMLButtonElement | null };
		const onSearch = vi.fn();
		const _badLinkRef = (
			// @ts-expect-error link branch must not accept HTMLButtonElement ref
			<SidebarItem href="/home" label="Home" ref={buttonRef} />
		);
		void _badLinkRef;

		render(
			<SidebarProvider collapsed>
				<Sidebar>
					<SidebarSearch registerShortcut shortcut="Ctrl+K" onClick={onSearch} />
					<ActionWrap href="/new">New</ActionWrap>
					<SidebarAction
						onFocus={(event) => {
							void event.currentTarget.tagName;
						}}
						ref={(node) => {
							void node?.tagName;
						}}
					>
						Run
					</SidebarAction>
					<SidebarNav>
						<ItemWrap label="Home" />
						<SidebarItem
							label="Alerts"
							onFocus={(event) => {
								void event.currentTarget.tagName;
							}}
							ref={(node) => {
								void node?.tagName;
							}}
						/>
					</SidebarNav>
					<SidebarFooter>
						<CardWrap
							collapsedIcon={<span aria-hidden="true">S</span>}
							tooltip={<StatusLabel />}
							onClick={() => {}}
						>
							Status
						</CardWrap>
						<SidebarCard
							onClick={() => {}}
							onFocus={(event) => {
								void event.currentTarget.focus();
							}}
							ref={(node) => {
								node?.focus();
							}}
						>
							Help
						</SidebarCard>
					</SidebarFooter>
				</Sidebar>
				<div role="dialog" aria-modal="true" hidden>
					Hidden modal
				</div>
				<div role="dialog" aria-modal="true" style={{ display: "none" }}>
					Display none modal
				</div>
				<div style={{ visibility: "hidden" }}>
					<div role="dialog" aria-modal="true">
						Visibility hidden ancestor modal
					</div>
				</div>
			</SidebarProvider>,
		);

		expect(screen.getByRole("button", { name: "Cluster healthy" })).toBeInTheDocument();
		fireEvent.keyDown(document, { key: "k", ctrlKey: true });
		expect(onSearch).toHaveBeenCalledTimes(1);
	});
});
