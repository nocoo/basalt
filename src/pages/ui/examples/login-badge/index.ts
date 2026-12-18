import { loadModuleScenarios } from "../../catalog-scenario";

export const LOGIN_BADGE_EXAMPLES = loadModuleScenarios({
	slug: "login-badge",
	metas: [
		{ key: "providers", title: "Bank-Card Visitor Badges" },
		{ key: "site-accents", title: "Site Theme Accent & Low-Key Actions" },
		{ key: "states", title: "Error & Warning States" },
	],
	renderModules: import.meta.glob("./*.tsx", { eager: true }),
	sourceModules: import.meta.glob("./*.tsx", {
		query: "?raw",
		import: "default",
		eager: true,
	}),
});
