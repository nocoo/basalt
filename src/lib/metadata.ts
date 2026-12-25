import { TEMPLATE_MANIFEST } from "../models/template-manifest";
import { getTemplateByManifestSlug } from "../models/templates";
import { catalogCategory } from "../pages/ui/catalog-categories";
import {
	canonicalUrl,
	documentTitle,
	escapeXml,
	jsonLdScript,
	type PageMetadata,
	SITE,
} from "./site";

const PAGE_TITLES: Readonly<Record<string, string>> = {
	"/ui": "React UI Components & Web UI Library · basalt.",
	"/ui/chart": "React Charts & ChartFrame Component · basalt.",
	"/dashboard": "Analytics Dashboard Template — React UI · basalt.",
	"/banking": "Finance & Wealth Dashboard Template · basalt.",
	"/network": "Network Operations Dashboard Template · basalt.",
	"/health": "Health Telemetry Dashboard Template · basalt.",
	"/forms": "React Form Components & Patterns · basalt.",
	"/tables": "React Data Tables & Grid Patterns · basalt.",
	"/navigation": "React Navigation UI Patterns · basalt.",
	"/dialogs": "React Dialog, Modal & Sheet Patterns · basalt.",
	"/palette": "Color Palette & Dark Mode Tokens · basalt.",
	"/typeface": "Typography & Type Scale System · basalt.",
	"/layout": "App Shell & Dashboard Layout System · basalt.",
	"/animation": "UI Motion & Animation Tokens — React · basalt.",
	"/loading-states": "React Skeleton & Loading States · basalt.",
	"/prompts": "AI Agent Prompts — Onboard & Upgrade Audit · basalt.",
	"/templates/not-found": "Not Found Page Template — React UI · basalt.",
	"/templates/agent-workspace": "AI Agent Workspace Template — React UI · basalt.",
	"/templates/ops-inbox": "Ops Inbox Dashboard Template — React UI · basalt.",
	"/templates/workspace-settings": "Workspace Settings Template — React UI · basalt.",
	"/templates/executive-dashboard": "Executive Dashboard Template — React UI · basalt.",
	"/templates/visitor-login": "Login Page Template — React UI · basalt.",
	"/templates/document-page": "Document & Policy Page Template · basalt.",
};

const PAGE_DESCRIPTIONS: Readonly<Record<string, string>> = {
	"/ui":
		"Explore the Basalt React UI library: matte web UI components, chart chrome, and reusable blocks with live examples, TypeScript APIs, and source code.",
	"/ui/chart":
		"Build matte React charts with Basalt ChartFrame, tooltips, and legends. Engine-agnostic chart chrome for Recharts, ECharts, and custom SVG dashboards.",
	"/dashboard":
		"An analytics dashboard template with KPI stat cards, sparklines, bar charts, radial gauges, and activity feeds built with Basalt React UI components.",
	"/banking":
		"Finance and wealth React dashboard template with account balances, asset allocation charts, funding flows, and transfer tables built with @nocoo/basalt.",
	"/network":
		"Network operations React dashboard template with latency charts, traffic topology, service health indicators, and incident timelines in @nocoo/basalt.",
	"/health":
		"Health telemetry React dashboard template with daily metric charts, activity heatmaps, trend analytics, and timeline views built with @nocoo/basalt.",
	"/forms":
		"React UI form patterns with accessible inputs, validation states, selects, date pickers, and field layouts built with @nocoo/basalt matte components.",
	"/tables":
		"React UI table and data grid patterns with sorting, pagination, inline charts, filter bars, and density controls built with @nocoo/basalt components.",
	"/navigation":
		"React UI navigation patterns featuring sidebars, breadcrumbs, tabs, command palettes, and table pagers built with @nocoo/basalt matte components.",
	"/dialogs":
		"React UI overlay patterns for dialogs, confirmation modals, side sheets, popovers, and context menus built with accessible @nocoo/basalt components.",
	"/palette":
		"Explore the Basalt React UI color palette: matte surface layers, chart palettes, and customizable accent tokens across light and dark mode themes.",
	"/typeface":
		"Explore Basalt React UI typography: Inter and JetBrains Mono across a 7-tier type scale, integer line boxes, OpenType features, and tabular numerals.",
	"/layout":
		"Build a responsive React UI application shell with Basalt: sidebar navigation, header bar, content island, page headings, and matte layered surfaces.",
	"/animation":
		"Explore Basalt React UI motion tokens, easing curves, transition durations, and reduced-motion safeguards for calm, responsive dashboard interfaces.",
	"/loading-states":
		"React UI loading state patterns with matte skeletons, spinners, progress bars, and optimistic transitions built with @nocoo/basalt design primitives.",
	"/prompts":
		"Copy-and-paste AI agent prompts for onboarding projects to @nocoo/basalt, upgrading with bare-control and CSS-override self-audits, and syncing AGENTS.md.",
	"/templates/not-found":
		"Reusable React UI 404 not-found page template with recovery CTA. Preview responsive layouts, inspect anatomy, and copy standalone source code.",
	"/templates/agent-workspace":
		"Collaborative React AI agent workspace template with execution trace, prompt composer, and file inspector. Preview widths and copy standalone source.",
	"/templates/ops-inbox":
		"Operations inbox React template for incident triage, runbook checklists, and SLA status updates. Preview responsive widths and copy standalone source.",
	"/templates/workspace-settings":
		"Workspace settings React UI template for team preferences, active sessions, API keys, and usage quotas. Preview layouts and copy standalone source.",
	"/templates/executive-dashboard":
		"Executive KPI React dashboard template with stat cards, capacity meters, and a sortable account table. Preview layouts and copy standalone source.",
	"/templates/visitor-login":
		"Compact React UI visitor login and 2FA verification page template on matte surfaces. Preview responsive widths and copy standalone React source code.",
	"/templates/document-page":
		"Standalone React UI document, terms, and policy reading page template on a bounded matte card. Preview responsive widths and copy standalone source.",
};

const TEMPLATE_DESCRIPTIONS: Readonly<Record<string, string>> = Object.fromEntries(
	TEMPLATE_MANIFEST.map((template) => [
		`/templates/${template.slug}`,
		`${template.description} Preview responsive widths, inspect template anatomy, and copy standalone React source.`,
	]),
);

const COMPONENT_ROUTE_RE = /^\/ui\/[^/]+$/;

function resolveTitle(path: string, pageName: string | undefined, categoryLabel?: string): string {
	if (path === "/") return SITE.homeTitle;
	if (PAGE_TITLES[path]) return PAGE_TITLES[path];
	if (categoryLabel) return documentTitle(`${categoryLabel} — React UI Components`);
	if (COMPONENT_ROUTE_RE.test(path)) {
		const base = pageName?.trim() || "Component";
		const full = `${base} — React UI Component`;
		return documentTitle(full.length <= 50 ? full : `${base} — React UI`);
	}
	return documentTitle(pageName);
}

export function pageMetadata(pathname: string, pageName?: string): PageMetadata {
	const path = pathname.replace(/\/+$/, "") || "/";
	const category = path.startsWith("/ui/overview/")
		? catalogCategory(path.slice("/ui/overview/".length))
		: undefined;
	const template = path.startsWith("/templates/")
		? getTemplateByManifestSlug(path.slice("/templates/".length))
		: undefined;
	const title = resolveTitle(path, pageName, category?.label);
	const description =
		path === "/"
			? SITE.description
			: (PAGE_DESCRIPTIONS[path] ??
				(category
					? `${category.description} Sizing, interaction, and best practices for Basalt React UI ${category.label.toLowerCase()}.`
					: template
						? (TEMPLATE_DESCRIPTIONS[path] ?? template.description)
						: path.startsWith("/ui/")
							? `${pageName?.trim() || "Component"} component in the Basalt React UI library. Explore live examples, TypeScript APIs, accessibility details, and source code.`
							: `${pageName?.trim() || "Interface"} examples built with Basalt React components. Explore the working layout, matte surfaces, and open-source implementation.`));
	return { path, title, description };
}

/** All share/search metadata is updated together on direct loads and client navigation. */
export function pageMetaTags(page: PageMetadata) {
	return [
		{ attribute: "name", key: "description", content: page.description },
		{ attribute: "property", key: "og:title", content: page.title },
		{ attribute: "property", key: "og:description", content: page.description },
		{ attribute: "property", key: "og:url", content: canonicalUrl(page.path) },
		{ attribute: "name", key: "twitter:title", content: page.title },
		{ attribute: "name", key: "twitter:description", content: page.description },
	] as const;
}

export function applyMetadataToHtml(html: string, page: PageMetadata): string {
	function upsert(pattern: RegExp, tag: string) {
		html = pattern.test(html)
			? html.replace(pattern, () => tag)
			: html.replace("</head>", () => `    ${tag}\n  </head>`);
	}
	upsert(/<title>[^<]*<\/title>/, `<title>${escapeXml(page.title)}</title>`);
	upsert(
		/<link rel="canonical"[^>]*>/,
		`<link rel="canonical" href="${escapeXml(canonicalUrl(page.path))}" />`,
	);
	for (const tag of pageMetaTags(page)) {
		upsert(
			new RegExp(`<meta ${tag.attribute}="${tag.key}"[^>]*>`),
			`<meta ${tag.attribute}="${tag.key}" content="${escapeXml(tag.content)}" />`,
		);
	}
	upsert(
		/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
		`<script type="application/ld+json">${jsonLdScript(page)}</script>`,
	);
	return html;
}
