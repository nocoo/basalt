import { LoginBadge, LoginProviderButton } from "@nocoo/basalt/components/login-badge";
import { SegmentControl } from "@nocoo/basalt/components/segment-control";
import { Globe } from "@nocoo/basalt/icons";
import { accentSwatchById, deriveAccentTokens } from "@nocoo/basalt/providers/accent";
import { type CSSProperties, useState, useSyncExternalStore } from "react";

function subscribeDarkMode(callback: () => void) {
	if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
		return () => {};
	}
	const observer = new MutationObserver(callback);
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class"],
	});
	return () => observer.disconnect();
}

function getIsDark() {
	return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
}

function useIsDark() {
	return useSyncExternalStore(subscribeDarkMode, getIsDark, () => false);
}

const SITES = [
	{ value: "indigo", label: "Indigo", brand: "Larky" },
	{ value: "teal", label: "Teal", brand: "Fundly" },
	{ value: "rose", label: "Rose", brand: "Firefly" },
	{ value: "amber", label: "Amber", brand: "Giraffe" },
] as const;

export default function LoginBadgeSiteAccentsExample() {
	const [accent, setAccent] = useState<(typeof SITES)[number]["value"]>("indigo");
	const isDark = useIsDark();
	const active = SITES.find((site) => site.value === accent) ?? SITES[0];
	const tokens = deriveAccentTokens(accentSwatchById(accent), isDark);
	const badgeThemeVars = {
		"--basalt-primary": tokens.primary,
		"--basalt-primary-foreground": tokens.primaryForeground,
	} as CSSProperties;

	return (
		<div className="flex flex-col items-center gap-basalt-layout py-basalt-card">
			<SegmentControl
				aria-label="Site brand accent"
				value={accent}
				onValueChange={(value) => setAccent(value as (typeof SITES)[number]["value"])}
				options={SITES.map((site) => ({ value: site.value, label: site.label }))}
			/>
			<div style={badgeThemeVars}>
				<LoginBadge
					brandName={active.brand}
					brandLogo={<Globe className="size-basalt-icon-lg" aria-hidden="true" />}
					roleLabel="MEMBER"
					badgeId="ID 2026-1218"
					title={`Sign in to ${active.brand}`}
					subtitle="Brand color stays on the header strip; sign-in actions remain quiet."
					status="OAuth 2.0 / OIDC"
				>
					<LoginProviderButton provider="microsoft" />
					<LoginProviderButton provider="google" />
					<LoginProviderButton provider="passkey" variant="secondary" />
				</LoginBadge>
			</div>
		</div>
	);
}
