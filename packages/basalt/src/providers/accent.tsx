import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	useSyncExternalStore,
} from "react";
import { createPreferenceStore } from "../utils/preference-store";

export type AccentSwatch = {
	id: string;
	label: string;
	token: string;
	light: string;
	dark: string;
};

/** Twelve candy accents inspired by the translucent iMac and iPhone 5C finishes. */
export const ACCENT_SWATCHES: readonly AccentSwatch[] = [
	{
		id: "primary",
		label: "Blue",
		token: "--basalt-accent-1",
		light: "204 88% 62%",
		dark: "204 90% 70%",
	},
	{
		id: "sky",
		label: "Ice",
		token: "--basalt-accent-2",
		light: "191 79% 70%",
		dark: "191 79% 74%",
	},
	{
		id: "teal",
		label: "Bondi",
		token: "--basalt-accent-3",
		light: "182 62% 47%",
		dark: "182 62% 63%",
	},
	{
		id: "green",
		label: "Green",
		token: "--basalt-accent-4",
		light: "113 58% 62%",
		dark: "113 58% 70%",
	},
	{
		id: "lime",
		label: "Lime",
		token: "--basalt-accent-5",
		light: "79 70% 64%",
		dark: "79 70% 70%",
	},
	{
		id: "amber",
		label: "Yellow",
		token: "--basalt-accent-6",
		light: "49 100% 69%",
		dark: "49 100% 73%",
	},
	{
		id: "orange",
		label: "Tangerine",
		token: "--basalt-accent-7",
		light: "27 95% 65%",
		dark: "27 95% 72%",
	},
	{
		id: "red",
		label: "Strawberry",
		token: "--basalt-accent-8",
		light: "5 85% 66%",
		dark: "5 85% 73%",
	},
	{
		id: "rose",
		label: "Pink",
		token: "--basalt-accent-9",
		light: "345 88% 72%",
		dark: "345 88% 77%",
	},
	{
		id: "purple",
		label: "Grape",
		token: "--basalt-accent-10",
		light: "280 53% 71%",
		dark: "280 53% 77%",
	},
	{
		id: "indigo",
		label: "Blueberry",
		token: "--basalt-accent-11",
		light: "237 66% 69%",
		dark: "237 66% 77%",
	},
	{
		id: "gray",
		label: "Pearl",
		token: "--basalt-accent-12",
		light: "210 20% 87%",
		dark: "210 20% 88%",
	},
];

const LEGACY_ACCENT_IDS = new Map<string, string>([
	["jade", "teal"],
	["vermilion", "red"],
	["magenta", "rose"],
	["orchid", "purple"],
	["cobalt", "indigo"],
	["steel", "primary"],
	["cadet", "sky"],
	["seafoam", "teal"],
	["olive", "lime"],
	["gold", "amber"],
	["tangerine", "orange"],
	["crimson", "red"],
]);

export const DEFAULT_ACCENT_ID = "primary";
const STORAGE_KEY = "basalt-accent";

type AccentContextValue = {
	accent: string;
	setAccent: (id: string) => void;
	swatches: readonly AccentSwatch[];
};

const AccentContext = createContext<AccentContextValue | null>(null);

export function accentSwatchById(id: string | null | undefined): AccentSwatch {
	const normalized = LEGACY_ACCENT_IDS.get(id ?? "") ?? id;
	return ACCENT_SWATCHES.find((swatch) => swatch.id === normalized) ?? ACCENT_SWATCHES[0];
}

function channel(c: number) {
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function parseHslChannels(hsl: string): [number, number, number] {
	const [hue, sat, light] = hsl.trim().split(/\s+/);
	const h = Number(hue);
	const s = Number(sat.replace("%", "")) / 100;
	const l = Number(light.replace("%", "")) / 100;
	return [h, s, l];
}

function hslToRgbChannels(h: number, s: number, l: number): [number, number, number] {
	const k = (n: number) => (n + h / 30) % 12;
	const a = s * Math.min(l, 1 - l);
	const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
	return [255 * f(0), 255 * f(8), 255 * f(4)];
}

function relativeLuminance(rgb: [number, number, number]): number {
	return (
		0.2126 * channel(rgb[0] / 255) + 0.7152 * channel(rgb[1] / 255) + 0.0722 * channel(rgb[2] / 255)
	);
}

function wcagContrast(rgbA: [number, number, number], rgbB: [number, number, number]): number {
	const lA = relativeLuminance(rgbA);
	const lB = relativeLuminance(rgbB);
	return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

const DARK_TEXT_RGB: [number, number, number] = [26, 26, 26]; // 0 0% 10%
const WHITE_TEXT_RGB: [number, number, number] = [255, 255, 255]; // 0 0% 100%

const LIGHT_SURFACES_RGB: [number, number, number][] = [
	[242, 242, 242], // background
	[250, 250, 250], // card
	[255, 255, 255], // secondary / bright / popover
];

const DARK_SURFACES_RGB: [number, number, number][] = [
	[19, 19, 19], // background
	[26, 26, 26], // card
	[32, 32, 32], // secondary
	[40, 40, 40], // bright
	[42, 42, 42], // popover
];

function compositeRgb(
	top: [number, number, number, number],
	bottom: [number, number, number],
): [number, number, number] {
	return [
		top[0] * top[3] + bottom[0] * (1 - top[3]),
		top[1] * top[3] + bottom[1] * (1 - top[3]),
		top[2] * top[3] + bottom[2] * (1 - top[3]),
	];
}

export interface AccentTokens {
	primary: string;
	primaryForeground: string;
	link: string;
	ring: string;
}

function satisfiesDarkPrimary(
	rgb: [number, number, number],
	fgRgb: [number, number, number],
): boolean {
	if (Math.min(...DARK_SURFACES_RGB.map((bg) => wcagContrast(rgb, bg))) < 3.05) {
		return false;
	}
	if (wcagContrast(rgb, fgRgb) < 4.55) {
		return false;
	}
	return DARK_SURFACES_RGB.every(
		(bg) => wcagContrast(compositeRgb([...rgb, 0.9], bg), fgRgb) >= 4.55,
	);
}

export function deriveAccentTokens(
	swatch: { light: string; dark: string },
	dark: boolean,
): AccentTokens {
	const [h, s, origL] = parseHslChannels(dark ? swatch.dark : swatch.light);
	const satPct = Math.round(s * 100);
	const targetSurfaces = dark ? DARK_SURFACES_RGB : LIGHT_SURFACES_RGB;
	let primary = dark ? swatch.dark : swatch.light;

	if (!dark) {
		const start = Math.min(Math.round(origL * 100), 60);
		for (let l = start; l >= 15; l--) {
			const rgb = hslToRgbChannels(h, s, l / 100);
			if (Math.min(...targetSurfaces.map((bg) => wcagContrast(rgb, bg))) < 4.55) {
				continue;
			}
			if (wcagContrast(rgb, WHITE_TEXT_RGB) < 4.55) {
				continue;
			}
			let hoverOk = true;
			for (const bg of targetSurfaces) {
				const hoverBg = compositeRgb([...rgb, 0.9], bg);
				if (wcagContrast(hoverBg, WHITE_TEXT_RGB) < 4.55) {
					hoverOk = false;
					break;
				}
			}
			if (hoverOk) {
				primary = `${h} ${satPct}% ${l}%`;
				break;
			}
		}
	} else {
		let resolved: string | null = null;
		const whiteStart = Math.min(Math.round(origL * 100), 75);
		for (let l = whiteStart; l >= 15; l--) {
			if (satisfiesDarkPrimary(hslToRgbChannels(h, s, l / 100), WHITE_TEXT_RGB)) {
				resolved = `${h} ${satPct}% ${l}%`;
				break;
			}
		}
		if (!resolved) {
			for (let l = Math.max(whiteStart + 1, 15); l <= 75; l++) {
				if (satisfiesDarkPrimary(hslToRgbChannels(h, s, l / 100), WHITE_TEXT_RGB)) {
					resolved = `${h} ${satPct}% ${l}%`;
					break;
				}
			}
		}
		if (!resolved) {
			const darkFgStart = Math.min(Math.round(origL * 100), 90);
			for (let l = darkFgStart; l <= 90; l++) {
				if (satisfiesDarkPrimary(hslToRgbChannels(h, s, l / 100), DARK_TEXT_RGB)) {
					resolved = `${h} ${satPct}% ${l}%`;
					break;
				}
			}
			if (!resolved) {
				for (let l = darkFgStart - 1; l >= 35; l--) {
					if (satisfiesDarkPrimary(hslToRgbChannels(h, s, l / 100), DARK_TEXT_RGB)) {
						resolved = `${h} ${satPct}% ${l}%`;
						break;
					}
				}
			}
		}
		if (resolved) {
			primary = resolved;
		}
	}

	let link = primary;
	if (dark) {
		link = swatch.dark;
		const linkStart = Math.max(Math.round(origL * 100), 45);
		for (let l = linkStart; l <= 85; l++) {
			const rgb = hslToRgbChannels(h, s, l / 100);
			if (targetSurfaces.every((bg) => wcagContrast(rgb, bg) >= 4.55)) {
				link = `${h} ${satPct}% ${l}%`;
				break;
			}
		}
	}

	return {
		primary,
		primaryForeground: accentForeground(primary),
		link,
		ring: dark ? link : primary,
	};
}

export function accentForeground(hsl: string) {
	const [h, s, l] = parseHslChannels(hsl);
	const rgb = hslToRgbChannels(h, s, l);
	const contrastWhite = wcagContrast(rgb, WHITE_TEXT_RGB);
	const contrastDark = wcagContrast(rgb, DARK_TEXT_RGB);
	return contrastDark >= contrastWhite ? ("0 0% 10%" as const) : ("0 0% 100%" as const);
}

export function applyAccent(id: string, dark = isDarkMode()) {
	if (typeof document === "undefined") {
		return;
	}
	applySwatch(accentSwatchById(id), dark);
}

const ACCENT_STYLE_ATTR = "data-basalt-accent";

type AccentDocumentEntry = {
	accent: string;
	cssText: string;
};

const activeAccentEntries: AccentDocumentEntry[] = [];

function buildAccentStylesheet(
	activeSwatch: AccentSwatch,
	swatches: readonly AccentSwatch[],
): string {
	const lightTokens = deriveAccentTokens(activeSwatch, false);
	const darkTokens = deriveAccentTokens(activeSwatch, true);
	const formatScope = (mode: "light" | "dark", tokens: AccentTokens) =>
		[
			...swatches.map((swatch) => `\t${swatch.token}: ${swatch[mode]};`),
			`\t--basalt-primary: ${tokens.primary};`,
			`\t--basalt-primary-foreground: ${tokens.primaryForeground};`,
			`\t--basalt-link: ${tokens.link};`,
			`\t--basalt-ring: ${tokens.ring};`,
		].join("\n");
	return `:root, .light, [data-mode="light"] {\n${formatScope("light", lightTokens)}\n}\n.dark, [data-mode="dark"] {\n${formatScope("dark", darkTokens)}\n}\n`;
}

function syncAccentDocumentStyle() {
	if (typeof document === "undefined") {
		return;
	}
	const root = document.documentElement;
	const existing = document.querySelector<HTMLStyleElement>(`style[${ACCENT_STYLE_ATTR}]`);
	const latest = activeAccentEntries[activeAccentEntries.length - 1];
	if (!latest) {
		existing?.remove();
		delete root.dataset.accent;
		return;
	}
	const styleEl = existing ?? document.createElement("style");
	if (!existing) {
		styleEl.setAttribute(ACCENT_STYLE_ATTR, "");
		(document.head ?? root).appendChild(styleEl);
	}
	if (styleEl.textContent !== latest.cssText) {
		styleEl.textContent = latest.cssText;
	}
	root.dataset.accent = latest.accent;
}

function applySwatch(swatch: AccentSwatch, dark: boolean) {
	const tokens = deriveAccentTokens(swatch, dark);
	const root = document.documentElement;
	root.style.setProperty("--basalt-primary", tokens.primary);
	root.style.setProperty("--basalt-primary-foreground", tokens.primaryForeground);
	root.style.setProperty("--basalt-link", tokens.link);
	root.style.setProperty("--basalt-ring", tokens.ring);
	root.dataset.accent = swatch.id;
}

export interface AccentProviderProps {
	/** Color overrides for the twelve preset IDs, using HSL channels (for example `204 88% 62%`).
	 * Invalid pairs and unknown IDs are ignored. Persistence belongs to the application.
	 * Chart colors remain fixed. */
	paletteOverrides?: Readonly<Record<string, { light: string; dark: string }>>;
	/**
	 * Application components wrapped by the accent context.
	 */
	children: ReactNode;
	/**
	 * Storage key used for accent persistence.
	 * @default "basalt-accent"
	 */
	storageKey?: string;
	/**
	 * Initial accent identifier used when no stored preference exists or during SSR.
	 * @default "primary"
	 */
	defaultAccent?: string;
	/**
	 * Whether to persist accent changes to localStorage.
	 * If false, localStorage is never read or written.
	 * @default true
	 */
	persist?: boolean;
	/**
	 * Controlled accent identifier. When provided, the provider acts as a controlled component
	 * and internal state is driven by this prop.
	 */
	accent?: string;
	/**
	 * Callback fired when accent change is requested.
	 * In controlled mode, callers are responsible for updating `accent`.
	 */
	onAccentChange?: (accent: string) => void;
	/**
	 * Whether to apply accent CSS variables and data-accent attribute to document.documentElement.
	 * Set to false when a host theme system manages CSS variables directly.
	 * @default true
	 */
	applyToDocument?: boolean;
}

function isValidAccentId(value: unknown): value is string {
	return (
		typeof value === "string" &&
		(ACCENT_SWATCHES.some((s) => s.id === value) || LEGACY_ACCENT_IDS.has(value))
	);
}

function validHsl(value: unknown): value is string {
	if (typeof value !== "string" || !/^\d+(?:\.\d+)?\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%$/.test(value))
		return false;
	const [h, s, l] = parseHslChannels(value);
	return h <= 360 && s <= 1 && l <= 1;
}

function isDarkMode(): boolean {
	if (typeof document === "undefined") {
		return false;
	}
	const root = document.documentElement;
	return root.classList.contains("dark") || root.dataset.mode === "dark";
}

export function AccentProvider({
	children,
	paletteOverrides,
	storageKey = STORAGE_KEY,
	defaultAccent = DEFAULT_ACCENT_ID,
	persist = true,
	accent: controlledAccent,
	onAccentChange,
	applyToDocument = true,
}: AccentProviderProps) {
	const isControlled = controlledAccent !== undefined;
	const swatches = useMemo(
		() =>
			ACCENT_SWATCHES.map((swatch) => {
				const override = paletteOverrides?.[swatch.id];
				return override && validHsl(override.light) && validHsl(override.dark)
					? { ...swatch, light: override.light, dark: override.dark }
					: swatch;
			}),
		[paletteOverrides],
	);

	const [store] = useState(() =>
		createPreferenceStore({
			storageKey,
			defaultValue: defaultAccent,
			persist,
			isValid: isValidAccentId,
			normalize: (value) => accentSwatchById(value).id,
			eventName: "basalt:accent-change",
		}),
	);

	useEffect(() => {
		store.updateConfig({ storageKey, defaultValue: defaultAccent, persist });
	}, [store, storageKey, defaultAccent, persist]);

	const getServerSnapshot = useCallback(() => accentSwatchById(defaultAccent).id, [defaultAccent]);

	const storeAccent = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);

	const currentAccent = isControlled ? accentSwatchById(controlledAccent).id : storeAccent;

	useEffect(() => {
		if (!applyToDocument || typeof document === "undefined") {
			return;
		}
		const activeSwatch = swatches.find((swatch) => swatch.id === currentAccent) ?? swatches[0];
		const entry: AccentDocumentEntry = {
			accent: activeSwatch.id,
			cssText: buildAccentStylesheet(activeSwatch, swatches),
		};
		activeAccentEntries.push(entry);
		syncAccentDocumentStyle();
		return () => {
			const index = activeAccentEntries.indexOf(entry);
			if (index !== -1) {
				activeAccentEntries.splice(index, 1);
			}
			syncAccentDocumentStyle();
		};
	}, [currentAccent, applyToDocument, swatches]);

	const setAccent = useCallback(
		(next: string) => {
			const validId = accentSwatchById(next).id;
			if (isControlled) {
				onAccentChange?.(validId);
				return;
			}
			store.setValue(validId);
			onAccentChange?.(validId);
		},
		[isControlled, onAccentChange, store],
	);

	const value = useMemo(
		() => ({ accent: currentAccent, setAccent, swatches }),
		[currentAccent, setAccent, swatches],
	);
	return <AccentContext.Provider value={value}>{children}</AccentContext.Provider>;
}

export function useAccent() {
	const ctx = useContext(AccentContext);
	if (!ctx) {
		throw new Error("useAccent must be used within AccentProvider");
	}
	return ctx;
}
