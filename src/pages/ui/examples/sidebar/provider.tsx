import { Button } from "@nocoo/basalt/components/button";
import {
	ContentIsland,
	Sidebar,
	SidebarItem,
	SidebarNav,
	SidebarProvider,
	useSidebar,
} from "@nocoo/basalt/components/sidebar";
import { Home, Settings } from "@nocoo/basalt/icons";

function Navigation() {
	return (
		<Sidebar>
			<SidebarNav>
				<SidebarItem active icon={<Home aria-hidden="true" />} label="Catalog" />
				<SidebarItem icon={<Settings aria-hidden="true" />} label="Settings" />
			</SidebarNav>
		</Sidebar>
	);
}

function Collapse() {
	const { collapsed, setCollapsed } = useSidebar();
	return (
		<Button type="button" onClick={() => setCollapsed(!collapsed)}>
			{collapsed ? "Expand" : "Collapse"}
		</Button>
	);
}

export default function SidebarProviderExample() {
	return (
		<SidebarProvider defaultCollapsed={false} peek>
			<div className="flex h-56 w-full overflow-hidden bg-basalt-background">
				<Navigation />
				<div className="flex min-w-0 flex-1 flex-col gap-basalt-space-lg p-basalt-space-lg">
					<Collapse />
					<ContentIsland className="p-basalt-space-lg">At a glance</ContentIsland>
				</div>
			</div>
		</SidebarProvider>
	);
}
