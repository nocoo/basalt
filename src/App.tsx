import { Skeleton } from "@nocoo/basalt/components/skeleton";
import { LinkProvider } from "@nocoo/basalt/providers/link";
import { ThemeProvider } from "@nocoo/basalt/providers/theme";
import { type ComponentType, lazy, type ReactNode, Suspense, useLayoutEffect } from "react";
import {
	BrowserRouter,
	Outlet,
	Route,
	Link as RouterLink,
	Routes,
	useLocation,
} from "react-router";
import { DeferredToaster } from "@/components/DeferredToaster";
import { RouteScrollReset } from "@/components/RouteScrollReset";
import { SitePaletteProvider } from "@/components/SitePaletteProvider";
import LandingPage from "./pages/LandingPage";

const AppTooltipProvider = lazy(() =>
	import("@nocoo/basalt/components/tooltip").then((module) => ({
		default: module.TooltipProvider,
	})),
);

const ReaderPage = lazy(() => import("./pages/layout-examples/ReaderPage"));
const ListDetailPage = lazy(() => import("./pages/layout-examples/ListDetailPage"));
const WorkspacePage = lazy(() => import("./pages/layout-examples/WorkspacePage"));

const DashboardLayout = lazy(() =>
	import("./components/DashboardLayout").then((module) => ({ default: module.DashboardLayout })),
);

const AnimationPage = lazy(() => import("./pages/AnimationPage"));
const BankingDashboardPage = lazy(() => import("./pages/BankingDashboardPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const DevExamplesPage = lazy(() => import("./pages/DevExamplesPage"));
const DialogsPage = lazy(() => import("./pages/DialogsPage"));
const FormsPage = lazy(() => import("./pages/FormsPage"));
const HealthPage = lazy(() => import("./pages/HealthPage"));
const LayoutPage = lazy(() => import("./pages/LayoutPage"));
const LoadingStatesPage = lazy(() => import("./pages/LoadingStatesPage"));
const NavigationPage = lazy(() => import("./pages/NavigationPage"));
const NetworkOpsDashboardPage = lazy(() => import("./pages/NetworkOpsDashboardPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PalettePage = lazy(() => import("./pages/PalettePage"));
const PromptsPage = lazy(() => import("./pages/PromptsPage"));
const TablesPage = lazy(() => import("./pages/TablesPage"));
const TemplateDetailPage = lazy(() => import("./pages/TemplateDetailPage"));
const TemplateViewportPage = lazy(() => import("./pages/TemplateViewportPage"));
const TypefacePage = lazy(() => import("./pages/TypefacePage"));
const UiIndexPage = lazy(() => import("./pages/ui/UiIndexPage"));
const UiCategoryOverviewPage = lazy(() => import("./pages/ui/UiCategoryOverviewPage"));
const ComponentDocPage = lazy(() => import("./pages/ui/ComponentDocPage"));
const UiSourceViewerPage = lazy(() => import("./pages/ui/UiSourceViewerPage"));

function AppLink({
	href,
	className,
	children,
	...props
}: {
	href: string;
	className?: string;
	children?: ReactNode;
} & Record<string, unknown>) {
	if (/^(https?:|mailto:|tel:)/.test(href)) {
		return (
			<a href={href} className={className} {...props}>
				{children}
			</a>
		);
	}
	return (
		<RouterLink to={href} className={className} {...props}>
			{children}
		</RouterLink>
	);
}

function RouteLoadingFallback() {
	const { pathname } = useLocation();
	if (pathname.startsWith("/view/")) {
		return (
			<div
				role="status"
				aria-live="polite"
				aria-label="Loading preview"
				className="min-h-full w-full bg-basalt-background"
			/>
		);
	}
	return (
		<div
			role="status"
			aria-live="polite"
			aria-label="Loading page"
			className="mx-auto flex w-full max-w-6xl flex-col gap-basalt-layout-lg p-basalt-layout-lg"
		>
			<span className="sr-only">Loading page</span>
			<div className="space-y-basalt-space-lg">
				<Skeleton
					variant="line"
					width="12rem"
					height="1.5rem"
					className="max-w-full rounded-basalt-sm"
				/>
				<Skeleton variant="line" width="24rem" height="1rem" className="max-w-full" />
			</div>
			<div className="grid grid-cols-1 gap-basalt-layout md:grid-cols-3">
				<Skeleton variant="block" height="7rem" className="rounded-basalt-lg" />
				<Skeleton variant="block" height="7rem" className="rounded-basalt-lg" />
				<Skeleton variant="block" height="7rem" className="rounded-basalt-lg" />
			</div>
			<Skeleton variant="block" height="16rem" className="rounded-basalt-lg" />
		</div>
	);
}

function routeElement(Page: ComponentType) {
	return (
		<Suspense fallback={<RouteLoadingFallback />}>
			<RouteScrollReset>
				<Page />
			</RouteScrollReset>
		</Suspense>
	);
}

function AppProviders() {
	const { pathname } = useLocation();
	useLayoutEffect(() => {
		delete document.documentElement.dataset.basaltRoute;
	}, []);
	return (
		<ThemeProvider
			applyToDocument={!pathname.startsWith("/view/") && !/^\/dev\/examples\/?$/.test(pathname)}
		>
			<SitePaletteProvider>
				<LinkProvider render={AppLink}>
					<DeferredToaster />
					<Routes>
						<Route path="/" element={routeElement(LandingPage)} />
						<Route
							element={
								<Suspense fallback={<RouteLoadingFallback />}>
									<AppTooltipProvider>
										<Outlet />
									</AppTooltipProvider>
								</Suspense>
							}
						>
							{/* Layout route: sidebar + header wraps all dashboard pages */}
							<Route element={<DashboardLayout />}>
								<Route path="/templates/:slug" element={routeElement(TemplateDetailPage)} />
								<Route path="/dashboard" element={routeElement(DashboardPage)} />
								<Route path="/banking" element={routeElement(BankingDashboardPage)} />
								<Route path="/network" element={routeElement(NetworkOpsDashboardPage)} />
								<Route path="/health" element={routeElement(HealthPage)} />
								<Route path="/forms" element={routeElement(FormsPage)} />
								<Route path="/tables" element={routeElement(TablesPage)} />
								<Route path="/navigation" element={routeElement(NavigationPage)} />
								<Route path="/dialogs" element={routeElement(DialogsPage)} />
								<Route path="/palette" element={routeElement(PalettePage)} />
								<Route path="/typeface" element={routeElement(TypefacePage)} />
								<Route path="/layout" element={routeElement(LayoutPage)} />
								<Route path="/animation" element={routeElement(AnimationPage)} />
								<Route path="/loading-states" element={routeElement(LoadingStatesPage)} />
								<Route path="/prompts" element={routeElement(PromptsPage)} />
								<Route path="/ui" element={routeElement(UiIndexPage)} />
								<Route
									path="/ui/overview/:category"
									element={routeElement(UiCategoryOverviewPage)}
								/>
								<Route path="/ui/:slug" element={routeElement(ComponentDocPage)} />
								<Route path="/ui/:slug/source" element={routeElement(UiSourceViewerPage)} />
							</Route>
							{/* Standalone pages (no sidebar) */}
							<Route path="/view/:slug" element={routeElement(TemplateViewportPage)} />
							<Route path="/dev/examples" element={routeElement(DevExamplesPage)} />
							<Route path="/examples/reader" element={routeElement(ReaderPage)} />
							<Route path="/examples/list-detail" element={routeElement(ListDetailPage)} />
							<Route path="/examples/workspace" element={routeElement(WorkspacePage)} />
							<Route path="/404" element={routeElement(NotFound)} />
							<Route path="*" element={routeElement(NotFound)} />
						</Route>
					</Routes>
				</LinkProvider>
			</SitePaletteProvider>
		</ThemeProvider>
	);
}

const App = () => (
	<BrowserRouter>
		<AppProviders />
	</BrowserRouter>
);

export default App;
