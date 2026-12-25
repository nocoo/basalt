import { AvatarInitials } from "@nocoo/basalt/components/avatar";
import { Badge } from "@nocoo/basalt/components/badge";
import { Button } from "@nocoo/basalt/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@nocoo/basalt/components/dropdown-menu";
import {
	Sidebar,
	SidebarAction,
	SidebarBrand,
	SidebarCard,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupAction,
	SidebarHeader,
	SidebarItem,
	SidebarNav,
	SidebarProvider,
	SidebarSearch,
	SidebarSubList,
	SidebarSwitcher,
	SidebarToggle,
	SidebarUser,
} from "@nocoo/basalt/components/sidebar";
import {
	Activity,
	BookOpen,
	Ellipsis,
	Folder,
	Home,
	Inbox,
	Layers,
	LogOut,
	Plus,
	Settings,
} from "@nocoo/basalt/icons";
import { useState } from "react";

const workspaces = [
	{ name: "North Clinic", env: "Production" },
	{ name: "West Studio", env: "Staging" },
];

const primaryItems = [
	{ label: "Home", icon: Home, href: "/ui/sidebar?destination=home" },
	{
		label: "Inbox",
		icon: Inbox,
		href: "/ui/sidebar?destination=inbox",
		count: 6,
		countTone: "attention" as const,
	},
	{
		label: "Library",
		icon: BookOpen,
		href: "/ui/sidebar?destination=library",
		count: 38,
	},
];

const drawings = [
	{ label: "Plans", count: 16 },
	{ label: "Elevations", count: 12 },
	{ label: "Sections", count: 10 },
];

export default function SidebarDefault() {
	const [collapsed, setCollapsed] = useState(false);
	const [active, setActive] = useState("Home");
	const [workspace, setWorkspace] = useState(workspaces[0]);
	return (
		<SidebarProvider collapsed={collapsed} onCollapsedChange={setCollapsed}>
			<Sidebar className="h-[41rem] max-w-full">
				<SidebarHeader>
					<SidebarBrand
						logo={
							<span aria-hidden="true" className="grid size-5 place-items-center font-semibold">
								CR
							</span>
						}
						name="Creamery"
						version="v1.0.0"
						action={
							<SidebarToggle
								collapseLabel="Collapse navigation example"
								expandLabel="Expand navigation example"
							/>
						}
					/>
				</SidebarHeader>
				<SidebarNav aria-label="Example care team">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<SidebarSwitcher
								icon={<Layers aria-hidden="true" />}
								label={workspace.name}
								subtitle={workspace.env}
							/>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="start" sideOffset={6}>
							{workspaces.map((option) => (
								<DropdownMenuItem key={option.name} onSelect={() => setWorkspace(option)}>
									{option.name} · {option.env}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
					<SidebarAction
						icon={<Plus aria-hidden="true" />}
						shortcut="⌘N"
						onClick={() => setActive("New record")}
					>
						New record
					</SidebarAction>
					<SidebarSearch onClick={() => setActive("Search")}>Search</SidebarSearch>
					{primaryItems.map(({ label, icon: Icon, href, count, countTone }) => (
						<SidebarItem
							key={label}
							href={href}
							icon={<Icon aria-hidden="true" />}
							label={label}
							count={count}
							countTone={countTone}
							dot={label === "Inbox" ? "info" : undefined}
							active={active === label}
							onClick={(event) => {
								event.preventDefault();
								setActive(label);
							}}
						/>
					))}
					<SidebarGroup
						label="Projects"
						count={drawings.length}
						chevronVisibility="hover"
						action={
							<SidebarGroupAction aria-label="Add project" onClick={() => setActive("Add project")}>
								<Plus aria-hidden="true" />
							</SidebarGroupAction>
						}
					>
						<SidebarItem
							icon={<Folder aria-hidden="true" />}
							label="Drawings"
							count={38}
							active={active === "Drawings"}
							actions={
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button variant="ghost" size="icon-sm" aria-label="Drawings options">
											<Ellipsis aria-hidden="true" />
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent align="end" sideOffset={4}>
										<DropdownMenuItem onSelect={() => setActive("Rename drawings")}>
											Rename
										</DropdownMenuItem>
										<DropdownMenuItem onSelect={() => setActive("Archive drawings")}>
											Archive
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							}
							onClick={() => setActive("Drawings")}
						/>
						<SidebarSubList>
							{drawings.map((item) => (
								<SidebarItem
									key={item.label}
									label={item.label}
									count={item.count}
									active={active === item.label}
									onClick={() => setActive(item.label)}
								/>
							))}
						</SidebarSubList>
					</SidebarGroup>
				</SidebarNav>
				<SidebarFooter>
					<SidebarCard
						collapsedIcon={<Activity aria-hidden="true" />}
						dot="success"
						tooltip="All systems healthy"
					>
						<div className="flex items-center justify-between gap-basalt-space-sm">
							<span className="font-medium">Runtime</span>
							<Badge tone="success" dot>
								Healthy
							</Badge>
						</div>
						<p className="mt-basalt-space-sm text-basalt-xs text-basalt-muted-foreground tabular-nums">
							300 runs · 1 retry
						</p>
					</SidebarCard>
					<SidebarUser
						name="Helen Park"
						subtitle="Care operations"
						avatar={<AvatarInitials name="Helen Park" initials="HP" />}
						menu={
							<>
								<DropdownMenuLabel className="font-normal">helen@example.com</DropdownMenuLabel>
								<DropdownMenuSeparator />
								<DropdownMenuItem onSelect={() => setActive("Settings")}>
									<Settings className="size-basalt-icon" aria-hidden="true" />
									Settings
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem onSelect={() => setActive("Signed out")}>
									<LogOut className="size-basalt-icon" aria-hidden="true" />
									Sign out
								</DropdownMenuItem>
							</>
						}
					/>
				</SidebarFooter>
			</Sidebar>
		</SidebarProvider>
	);
}
