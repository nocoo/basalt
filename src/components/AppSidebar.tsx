import {
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandItemMeta,
	CommandList,
	CommandPalette,
} from "@nocoo/basalt/components/command-palette";
import { Link } from "@nocoo/basalt/components/link";
import { Separator } from "@nocoo/basalt/components/separator";
import {
	Sidebar,
	SidebarBrand,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarItem,
	SidebarNav,
	SidebarPartition,
	SidebarProvider,
	SidebarSearch,
	SidebarToggle,
} from "@nocoo/basalt/components/sidebar";
import {
	Activity,
	AlignLeft,
	AppWindow,
	Award,
	BarChart3,
	Bell,
	BookOpen,
	Bot,
	Calendar,
	ChevronRight,
	ChevronsDown,
	ChevronsDownUp,
	ChevronsUpDown,
	Circle,
	Clipboard,
	Code,
	Columns3,
	Command,
	CreditCard,
	Ellipsis,
	ExternalLink,
	Eye,
	EyeOff,
	FileCode,
	FileQuestion,
	FileText,
	Filter,
	FolderInput,
	FormInput,
	Gauge,
	Hash,
	HeartPulse,
	Inbox,
	Keyboard,
	Layers,
	LayoutDashboard,
	LayoutGrid,
	LayoutTemplate,
	LineChart,
	Link2,
	List,
	Loader,
	Loader2,
	LogIn,
	type LucideIcon,
	Megaphone,
	Menu,
	MessageCircle,
	MessageSquare,
	Minus,
	MousePointer2,
	MousePointerClick,
	Navigation,
	Palette,
	PanelLeft,
	PanelRight,
	PiggyBank,
	RectangleEllipsis,
	Search,
	Settings,
	SlidersHorizontal,
	Sparkles,
	Square,
	SquareCheck,
	Sun,
	Table,
	Table2,
	Tag,
	TextCursorInput,
	ToggleLeft,
	ToggleRight,
	TrendingUp,
	TriangleAlert,
	Type,
	Upload,
	UserRound,
	Wallet,
	Wrench,
} from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { BasaltLogo } from "@/components/BasaltLogo";
import { APP_VERSION } from "@/lib/version";
import {
	type NavIconId,
	normalizePathname,
	type ShellNavGroup,
	type ShellNavItem,
} from "@/models/navigation";
import { useShellNavigationViewModel } from "@/viewmodels/useShellNavigationViewModel";

const NAV_ICONS: Record<NavIconId, LucideIcon> = {
	activity: Activity,
	"align-left": AlignLeft,
	"app-window": AppWindow,
	award: Award,
	"bar-chart": BarChart3,
	bell: Bell,
	"book-open": BookOpen,
	bot: Bot,
	calendar: Calendar,
	"chevron-right": ChevronRight,
	"chevrons-down": ChevronsDown,
	"chevrons-down-up": ChevronsDownUp,
	"chevrons-up-down": ChevronsUpDown,
	circle: Circle,
	clipboard: Clipboard,
	code: Code,
	columns: Columns3,
	command: Command,
	"credit-card": CreditCard,
	ellipsis: Ellipsis,
	"external-link": ExternalLink,
	eye: Eye,
	"eye-off": EyeOff,
	"file-code": FileCode,
	"file-question": FileQuestion,
	"file-text": FileText,
	filter: Filter,
	"folder-input": FolderInput,
	"form-input": FormInput,
	gauge: Gauge,
	hash: Hash,
	"heart-pulse": HeartPulse,
	inbox: Inbox,
	keyboard: Keyboard,
	layers: Layers,
	"layout-dashboard": LayoutDashboard,
	"layout-grid": LayoutGrid,
	"layout-template": LayoutTemplate,
	"line-chart": LineChart,
	link: Link2,
	list: List,
	loader: Loader,
	"loader-circle": Loader2,
	"log-in": LogIn,
	megaphone: Megaphone,
	menu: Menu,
	"message-circle": MessageCircle,
	"message-square": MessageSquare,
	minus: Minus,
	"mouse-pointer": MousePointer2,
	"mouse-pointer-click": MousePointerClick,
	navigation: Navigation,
	palette: Palette,
	"panel-left": PanelLeft,
	"panel-right": PanelRight,
	"piggy-bank": PiggyBank,
	"rectangle-ellipsis": RectangleEllipsis,
	search: Search,
	settings: Settings,
	sliders: SlidersHorizontal,
	sparkles: Sparkles,
	square: Square,
	"square-check": SquareCheck,
	sun: Sun,
	table: Table,
	"table-grid": Table2,
	tag: Tag,
	"text-cursor": TextCursorInput,
	"toggle-left": ToggleLeft,
	"toggle-right": ToggleRight,
	"trending-up": TrendingUp,
	"triangle-alert": TriangleAlert,
	type: Type,
	upload: Upload,
	"user-round": UserRound,
	wallet: Wallet,
	wrench: Wrench,
};

function NavItemButton({
	path,
	label,
	iconId,
	external,
	catalogSlug,
	currentPath,
}: {
	path: string;
	label: string;
	iconId: NavIconId;
	external?: boolean;
	catalogSlug?: string;
	currentPath: string;
}) {
	const Icon = NAV_ICONS[iconId];
	const itemRef = useRef<HTMLAnchorElement>(null);
	const active = !external && currentPath === path;

	useEffect(() => {
		if (active && typeof itemRef.current?.scrollIntoView === "function") {
			itemRef.current.scrollIntoView({ block: "nearest" });
		}
	}, [active, currentPath]);

	return (
		<SidebarItem
			ref={itemRef}
			href={path}
			active={active}
			icon={<Icon aria-hidden="true" />}
			label={label}
			external={external}
			data-catalog-slug={catalogSlug}
			target={external ? "_blank" : undefined}
			rel={external ? "noopener noreferrer" : undefined}
		/>
	);
}

function RouteAwareSidebarGroup({
	label,
	count,
	containsActive,
	children,
}: {
	label: string;
	count: number;
	containsActive: boolean;
	children: ReactNode;
}) {
	const [open, setOpen] = useState(containsActive);

	useEffect(() => {
		if (containsActive) {
			setOpen(true);
		}
	}, [containsActive]);

	return (
		<SidebarGroup label={label} count={count} open={open} onOpenChange={setOpen}>
			{children}
		</SidebarGroup>
	);
}

function NavGroupSection({ group, currentPath }: { group: ShellNavGroup; currentPath: string }) {
	const containsActive = group.items.some((item) => !item.external && item.path === currentPath);
	return (
		<RouteAwareSidebarGroup
			label={group.label}
			count={group.items.length}
			containsActive={containsActive}
		>
			{group.items.map((item) => (
				<NavItemButton
					key={item.path}
					path={item.path}
					label={item.label}
					iconId={item.iconId}
					external={item.external}
					currentPath={currentPath}
				/>
			))}
		</RouteAwareSidebarGroup>
	);
}

function NavFlatList({
	items,
	currentPath,
}: {
	items: readonly ShellNavItem[];
	currentPath: string;
}) {
	return (
		<div className="flex flex-col gap-basalt-nav-gap">
			{items.map((item) => (
				<NavItemButton
					key={item.path}
					path={item.path}
					label={item.label}
					iconId={item.iconId}
					external={item.external}
					currentPath={currentPath}
				/>
			))}
		</div>
	);
}

function LibraryNav({
	indexItem,
	categoryGroups,
	currentPath,
	collapsed,
}: {
	indexItem: ShellNavItem;
	categoryGroups: ReturnType<typeof useShellNavigationViewModel>["libraryCategoryGroups"];
	currentPath: string;
	collapsed: boolean;
}) {
	if (collapsed) {
		return <NavFlatList items={[indexItem]} currentPath={currentPath} />;
	}
	return (
		<div>
			<NavFlatList items={[indexItem]} currentPath={currentPath} />
			{categoryGroups.map((group) => {
				const containsActive =
					group.overviewPath === currentPath ||
					group.items.some(
						(item) => currentPath === item.path || currentPath === `${item.path}/source`,
					);
				return (
					<RouteAwareSidebarGroup
						key={group.category}
						label={group.label}
						count={group.items.length}
						containsActive={containsActive}
					>
						{group.items.map((item) => (
							<NavItemButton
								key={item.path}
								path={item.path}
								label={item.label}
								iconId={item.iconId}
								catalogSlug={item.slug}
								currentPath={currentPath}
							/>
						))}
					</RouteAwareSidebarGroup>
				);
			})}
		</div>
	);
}

export interface ShellCommandPaletteProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ShellCommandPalette({ open, onOpenChange }: ShellCommandPaletteProps) {
	const navigate = useNavigate();
	const [searchQuery, setSearchQuery] = useState("");
	const vm = useShellNavigationViewModel(searchQuery, open);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			onOpenChange(nextOpen);
			if (!nextOpen) {
				setSearchQuery("");
			}
		},
		[onOpenChange],
	);

	const handleSelect = useCallback(
		(path: string) => {
			onOpenChange(false);
			setSearchQuery("");
			navigate(path);
		},
		[navigate, onOpenChange],
	);

	return (
		<CommandPalette open={open} onOpenChange={handleOpenChange} shouldFilter={false}>
			{open ? (
				<>
					<CommandInput
						placeholder="Search pages and components..."
						value={searchQuery}
						onValueChange={setSearchQuery}
					/>
					<CommandList>
						<CommandEmpty>No results found.</CommandEmpty>
						{vm.commandResults.templateGroups.map((group) => (
							<CommandGroup key={group.id} heading={group.label}>
								{group.items.map((item) => {
									const Icon = NAV_ICONS[item.iconId];
									return (
										<CommandItem
											key={item.path}
											value={`${item.label} ${item.path}`}
											onSelect={() => handleSelect(item.path)}
											className="cursor-pointer gap-basalt-space-lg"
										>
											<Icon
												className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate">{item.label}</span>
										</CommandItem>
									);
								})}
							</CommandGroup>
						))}
						{vm.commandResults.showcases.length > 0 && (
							<CommandGroup heading="Showcases">
								{vm.commandResults.showcases.map((item) => {
									const Icon = NAV_ICONS[item.iconId];
									return (
										<CommandItem
											key={item.path}
											value={`${item.label} ${item.path}`}
											onSelect={() => handleSelect(item.path)}
											className="cursor-pointer gap-basalt-space-lg"
										>
											<Icon
												className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate">{item.label}</span>
										</CommandItem>
									);
								})}
							</CommandGroup>
						)}
						{vm.commandResults.patterns.length > 0 && (
							<CommandGroup heading="Patterns">
								{vm.commandResults.patterns.map((item) => {
									const Icon = NAV_ICONS[item.iconId];
									return (
										<CommandItem
											key={item.path}
											value={item.label}
											onSelect={() => handleSelect(item.path)}
											className="cursor-pointer gap-basalt-space-lg"
										>
											<Icon
												className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate">{item.label}</span>
										</CommandItem>
									);
								})}
							</CommandGroup>
						)}
						{vm.commandResults.foundations.length > 0 && (
							<CommandGroup heading="Foundations">
								{vm.commandResults.foundations.map((item) => {
									const Icon = NAV_ICONS[item.iconId];
									return (
										<CommandItem
											key={item.path}
											value={item.label}
											onSelect={() => handleSelect(item.path)}
											className="cursor-pointer gap-basalt-space-lg"
										>
											<Icon
												className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate">{item.label}</span>
										</CommandItem>
									);
								})}
							</CommandGroup>
						)}
						{vm.commandResults.libraryEntries.length > 0 ||
						vm.commandResults.catalogEntries.length > 0 ? (
							<CommandGroup heading="Library">
								{vm.commandResults.libraryEntries.map((item) => {
									const Icon = NAV_ICONS[item.iconId];
									return (
										<CommandItem
											key={item.path}
											value={`${item.label} ${item.path}`}
											onSelect={() => handleSelect(item.path)}
											className="cursor-pointer gap-basalt-space-lg"
										>
											<Icon
												className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate">{item.label}</span>
										</CommandItem>
									);
								})}
								{vm.commandResults.catalogEntries.map((entry) => {
									const Icon = NAV_ICONS[entry.iconId];
									return (
										<CommandItem
											key={entry.slug}
											value={entry.searchValue}
											data-catalog-slug={entry.slug}
											onSelect={() => handleSelect(entry.path)}
											className="cursor-pointer gap-basalt-space-lg"
										>
											<Icon
												className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="truncate">{entry.name}</span>
											<CommandItemMeta className="ms-auto shrink-0">
												{entry.categoryLabel}
											</CommandItemMeta>
										</CommandItem>
									);
								})}
							</CommandGroup>
						) : null}
					</CommandList>
				</>
			) : null}
		</CommandPalette>
	);
}

interface AppSidebarProps {
	collapsed: boolean;
	onToggle: () => void;
	resizable?: boolean;
	/** Rendered inside the mobile Sheet: the brand action closes the drawer instead of collapsing. */
	drawer?: boolean;
	/** Controlled command palette state lifted to DashboardLayout so mobile header can trigger search. */
	searchOpen?: boolean;
	onSearchOpenChange?: (open: boolean) => void;
}

export function AppSidebar({
	collapsed,
	onToggle,
	resizable = true,
	drawer = false,
	searchOpen: controlledSearchOpen,
	onSearchOpenChange,
}: AppSidebarProps) {
	const [uncontrolledSearchOpen, setUncontrolledSearchOpen] = useState(false);
	const isSearchControlled = onSearchOpenChange !== undefined;
	const searchOpen = isSearchControlled ? Boolean(controlledSearchOpen) : uncontrolledSearchOpen;
	const vm = useShellNavigationViewModel("", false);
	const normalizedPath = normalizePathname(vm.pathname);

	const handleSearchTrigger = useCallback(() => {
		if (drawer) {
			onToggle();
		}
		if (isSearchControlled) {
			onSearchOpenChange(drawer ? true : !searchOpen);
		} else {
			setUncontrolledSearchOpen((prev) => (drawer ? true : !prev));
		}
	}, [drawer, isSearchControlled, onSearchOpenChange, onToggle, searchOpen]);

	return (
		<SidebarProvider collapsed={collapsed} onCollapsedChange={onToggle}>
			<Sidebar aria-label="Catalog sidebar" resizable={resizable}>
				<SidebarHeader>
					<SidebarBrand
						logo={
							<Link href="/" aria-label="Home" className="no-underline hover:no-underline">
								<BasaltLogo alt="" data-sidebar-brand-image="" className="object-contain" />
							</Link>
						}
						name="basalt."
						version={`v${APP_VERSION}`}
						action={
							drawer ? (
								<SidebarToggle
									data-sidebar-toggle=""
									mode="dismiss"
									dismissLabel="Close navigation menu"
									onDismiss={onToggle}
								/>
							) : (
								<SidebarToggle
									data-sidebar-toggle=""
									collapseLabel="Collapse sidebar"
									expandLabel="Expand sidebar"
								/>
							)
						}
					/>
				</SidebarHeader>
				<SidebarNav aria-label="Catalog navigation">
					<SidebarSearch registerShortcut={!drawer} onClick={handleSearchTrigger}>
						Search
					</SidebarSearch>
					<SidebarPartition>Templates</SidebarPartition>
					{vm.templateNavGroups.map((group) => (
						<NavGroupSection key={group.id} group={group} currentPath={normalizedPath} />
					))}
					{!collapsed ? (
						<Separator className="mx-basalt-row-x my-basalt-content-gap w-auto" />
					) : null}
					<SidebarPartition>Showcases</SidebarPartition>
					<NavFlatList items={vm.showcaseNavItems} currentPath={normalizedPath} />
					{!collapsed ? (
						<Separator className="mx-basalt-row-x my-basalt-content-gap w-auto" />
					) : null}
					<SidebarPartition>Patterns</SidebarPartition>
					<NavFlatList items={vm.patternNavItems} currentPath={normalizedPath} />
					{!collapsed ? (
						<Separator className="mx-basalt-row-x my-basalt-content-gap w-auto" />
					) : null}
					<SidebarPartition>Foundations</SidebarPartition>
					<NavFlatList items={vm.foundationNavItems} currentPath={normalizedPath} />
					{!collapsed ? (
						<Separator className="mx-basalt-row-x my-basalt-content-gap w-auto" />
					) : null}
					<SidebarPartition>Library</SidebarPartition>
					<LibraryNav
						indexItem={vm.libraryIndexItem}
						categoryGroups={vm.libraryCategoryGroups}
						currentPath={normalizedPath}
						collapsed={collapsed}
					/>
				</SidebarNav>
				<SidebarFooter className="gap-basalt-nav-gap">
					<SidebarItem
						href="/llms.txt"
						icon={<FileText aria-hidden="true" />}
						label="llms.txt"
						external
						target="_blank"
						rel="noopener noreferrer"
					/>
					<SidebarItem
						href="/palette"
						active={normalizedPath === "/palette"}
						icon={<Palette aria-hidden="true" />}
						label="Theme studio"
					/>
					{!collapsed ? (
						<div className="flex items-center justify-between gap-basalt-space-md px-basalt-row-x pt-basalt-space-sm text-basalt-xs text-basalt-muted-foreground">
							<span className="tabular-nums">@nocoo/basalt v{APP_VERSION}</span>
							<a
								href="https://github.com/nocoo/basalt"
								target="_blank"
								rel="noopener noreferrer"
								className="basalt-focus inline-flex items-center gap-basalt-space-xs rounded-basalt-xs text-basalt-muted-foreground no-underline transition-colors basalt-motion hover:text-basalt-foreground"
							>
								<span>GitHub</span>
								<ExternalLink className="size-basalt-icon-sm" aria-hidden="true" />
							</a>
						</div>
					) : null}
				</SidebarFooter>
				{!isSearchControlled ? (
					<ShellCommandPalette
						open={uncontrolledSearchOpen}
						onOpenChange={setUncontrolledSearchOpen}
					/>
				) : null}
			</Sidebar>
		</SidebarProvider>
	);
}
