import {
	AppHeader,
	AppHeaderMenuButton,
	HeaderAction,
	ProjectLinks,
} from "@nocoo/basalt/components/app-header";
import { AppMain, AppShell, AppSkipLink } from "@nocoo/basalt/components/app-shell";
import { ContentIsland, SidebarDrawer } from "@nocoo/basalt/components/sidebar";
import { ThemeToggle } from "@nocoo/basalt/components/theme-toggle";
import { Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Outlet } from "react-router";
import { AccentPicker } from "@/components/AccentPicker";
import { AppSidebar, ShellCommandPalette } from "@/components/AppSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSiteTitle } from "@/hooks/use-site-title";
import { useShellNavigationViewModel } from "@/viewmodels/useShellNavigationViewModel";

export function DashboardLayout() {
	const [collapsed, setCollapsed] = useState(false);
	const isMobile = useIsMobile();
	const [mobileOpen, setMobileOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const mobileNavId = useId();
	const { pathname, title, breadcrumbs } = useShellNavigationViewModel("", false);

	const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
	useSiteTitle(title);

	// Close mobile sidebar on route change: pathname is the intentional trigger.
	// biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value used inside
	useEffect(() => {
		setMobileOpen(false);
	}, [pathname]);

	return (
		<AppShell layout="responsive" className="relative" data-dashboard-shell>
			<AppSkipLink>Skip to main content</AppSkipLink>
			{!isMobile ? (
				<AppSidebar
					collapsed={collapsed}
					onToggle={() => setCollapsed(!collapsed)}
					searchOpen={searchOpen}
					onSearchOpenChange={setSearchOpen}
				/>
			) : (
				<SidebarDrawer
					id={mobileNavId}
					open={mobileOpen}
					onOpenChange={setMobileOpen}
					returnFocusRef={mobileTriggerRef}
					title="Navigation menu"
					description="Browse Basalt components, templates, and documentation."
				>
					<AppSidebar
						collapsed={false}
						onToggle={() => setMobileOpen(false)}
						resizable={false}
						drawer
						searchOpen={searchOpen}
						onSearchOpenChange={setSearchOpen}
					/>
				</SidebarDrawer>
			)}
			<ShellCommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
			<AppMain>
				<AppHeader
					leading={
						isMobile ? (
							<AppHeaderMenuButton
								ref={mobileTriggerRef}
								label="Open navigation menu"
								aria-expanded={mobileOpen}
								aria-controls={mobileNavId}
								onClick={() => setMobileOpen(true)}
							/>
						) : null
					}
					breadcrumbs={breadcrumbs.map((segment) => ({ ...segment }))}
					breadcrumbsLabel="Breadcrumb"
					title={undefined}
					actions={
						<>
							{isMobile ? (
								<HeaderAction
									label="Search pages and components"
									onClick={() => setSearchOpen(true)}
								>
									<Search aria-hidden="true" />
								</HeaderAction>
							) : null}
							<AccentPicker />
							<span className="hidden items-center gap-basalt-space-sm sm:inline-flex">
								<ProjectLinks
									github="nocoo/basalt"
									hexly="basalt"
									name="Basalt"
									githubLabel="GitHub repository"
								/>
							</span>
							<ThemeToggle
								labels={{
									light: "Switch to light theme",
									dark: "Switch to dark theme",
									system: "Use system theme",
								}}
							/>
						</>
					}
				/>
				<ContentIsland className="relative min-w-0" data-doc-scroll>
					<Outlet />
				</ContentIsland>
			</AppMain>
		</AppShell>
	);
}
