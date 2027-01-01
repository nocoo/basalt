import { AppHeader, AppHeaderMenuButton } from "@nocoo/basalt/components/app-header";
import { AppMain, AppShell, AppSkipLink } from "@nocoo/basalt/components/app-shell";
import { Button, LinkButton } from "@nocoo/basalt/components/button";
import { Input } from "@nocoo/basalt/components/input";
import { Label } from "@nocoo/basalt/components/label";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { PageHeader } from "@nocoo/basalt/components/page-header";
import {
	ContentIsland,
	Sidebar,
	SidebarDrawer,
	SidebarFooter,
	SidebarHeader,
	SidebarItem,
	SidebarNav,
} from "@nocoo/basalt/components/sidebar";
import { useRef, useState } from "react";

export default function WorkspacePage() {
	const [saved, setSaved] = useState(false);
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [layout, setLayout] = useState<"workspace" | "responsive" | "document">("responsive");
	const menuTriggerRef = useRef<HTMLButtonElement>(null);
	return (
		<AppShell layout={layout}>
			<AppSkipLink>Skip to content</AppSkipLink>
			<Sidebar aria-label="Desktop workspace" className="hidden md:flex">
				<SidebarHeader>Basalt workspace</SidebarHeader>
				<SidebarNav>
					<LinkButton href="/examples/reader" variant="ghost">
						Field journal
					</LinkButton>
				</SidebarNav>
				<SidebarFooter>Document or bounded layout</SidebarFooter>
			</Sidebar>
			<SidebarDrawer
				open={drawerOpen}
				onOpenChange={setDrawerOpen}
				returnFocusRef={menuTriggerRef}
				title="Workspace navigation"
				description="Local layout examples."
			>
				<Sidebar resizable={false}>
					<SidebarHeader>Basalt layouts</SidebarHeader>
					<SidebarNav>
						{Array.from({ length: 30 }, (_, index) => (
							<SidebarItem
								key={`section-${index}`}
								className="min-h-basalt-touch"
								onClick={() => setDrawerOpen(false)}
							>
								Section {index + 1}
							</SidebarItem>
						))}
					</SidebarNav>
					<SidebarFooter>
						<Button className="min-h-11" onClick={() => setDrawerOpen(false)}>
							Close navigation
						</Button>
					</SidebarFooter>
				</Sidebar>
			</SidebarDrawer>
			<AppMain>
				<AppHeader
					density="compact"
					title="Workspace settings"
					leading={
						<AppHeaderMenuButton
							ref={menuTriggerRef}
							label="Open navigation"
							aria-expanded={drawerOpen}
							onClick={() => setDrawerOpen(true)}
						/>
					}
					actions={
						<LinkButton href="/layout" variant="ghost">
							Layouts
						</LinkButton>
					}
				/>
				<ContentIsland>
					<div className="mx-auto max-w-2xl space-y-basalt-layout-lg">
						<PageHeader
							title="Profile and preferences"
							description="An inset form surface. Resize, tab through fields, then open and dismiss navigation."
						/>
						<LayerCard className="space-y-basalt-card">
							<div
								role="group"
								aria-label="Scroll layout"
								className="flex flex-wrap gap-basalt-space-lg"
							>
								{(["responsive", "document", "workspace"] as const).map((mode) => (
									<Button
										key={mode}
										variant="outline"
										className="min-h-11"
										aria-pressed={layout === mode}
										onClick={() => setLayout(mode)}
									>
										{mode}
									</Button>
								))}
							</div>
							<form
								aria-label="Workspace profile"
								className="space-y-basalt-card"
								onSubmit={(event) => {
									event.preventDefault();
									setSaved(true);
								}}
							>
								{Array.from({ length: 14 }, (_, index) => (
									<div key={`field-${index}`} className="space-y-basalt-space-lg">
										<Label htmlFor={`field-${index}`}>
											{index === 13 ? "Final note" : `Preference ${index + 1}`}
										</Label>
										<Input
											id={`field-${index}`}
											name={`field-${index}`}
											className="min-h-11 text-basalt-base"
											autoComplete="off"
											required={index === 13}
										/>
									</div>
								))}
								<Button type="submit" className="min-h-11">
									Save preferences
								</Button>
								<p role="status">
									{saved ? "Preferences saved locally." : "Nothing is sent to a server."}
								</p>
							</form>
						</LayerCard>
					</div>
				</ContentIsland>
			</AppMain>
		</AppShell>
	);
}
