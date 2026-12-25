import { useCallback, useEffect, useRef, useState } from "react";
import { getTemplateBySlug } from "@/lib/template-catalog";
import type { TemplateSlug, TemplateViewport } from "@/models/template-manifest";

export type WorkbenchMode = "preview" | "code";
export type PreviewThemeOverride = "site" | "light" | "dark";

const COPY_RESET_MS = 2000;

export function useTemplateWorkbenchViewModel(
	slug: TemplateSlug,
	resolvedSiteTheme: "light" | "dark",
	defaultViewport: TemplateViewport = "desktop",
) {
	const entry = getTemplateBySlug(slug);
	const defaultPartId = entry?.parts[0]?.id ?? "";

	const [mode, setMode] = useState<WorkbenchMode>("preview");
	const [viewportOverride, setViewportOverride] = useState<TemplateViewport | null>(null);
	const [themeOverride, setThemeOverride] = useState<PreviewThemeOverride>("site");
	const [reloadKey, setReloadKey] = useState(0);
	const [activePartId, setActivePartId] = useState(defaultPartId);
	const [copied, setCopied] = useState(false);
	const [copyError, setCopyError] = useState(false);
	const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const clearCopyTimer = useCallback(() => {
		if (copyTimerRef.current !== null) {
			clearTimeout(copyTimerRef.current);
			copyTimerRef.current = null;
		}
	}, []);

	useEffect(() => {
		clearCopyTimer();
		setMode("preview");
		setViewportOverride(null);
		setThemeOverride("site");
		setReloadKey(0);
		setActivePartId(defaultPartId);
		setCopied(false);
		setCopyError(false);
	}, [slug, defaultPartId, clearCopyTimer]);

	useEffect(() => clearCopyTimer, [clearCopyTimer]);

	const viewport: TemplateViewport = viewportOverride ?? defaultViewport;
	const effectiveTheme: "light" | "dark" =
		themeOverride === "site" ? resolvedSiteTheme : themeOverride;

	async function copySource(
		writeClipboard = (text: string) => navigator.clipboard.writeText(text),
	) {
		try {
			const current = getTemplateBySlug(slug);
			if (!current) throw new Error("Unknown template");
			await writeClipboard(current.consumerSource);
			clearCopyTimer();
			setCopied(true);
			setCopyError(false);
			copyTimerRef.current = setTimeout(() => {
				copyTimerRef.current = null;
				setCopied(false);
			}, COPY_RESET_MS);
		} catch {
			clearCopyTimer();
			setCopied(false);
			setCopyError(true);
		}
	}

	function setViewport(next: TemplateViewport) {
		setViewportOverride(next);
	}

	function selectPart(partId: string) {
		setMode("preview");
		setActivePartId(partId);
	}

	function reload() {
		setReloadKey((current) => current + 1);
	}

	return {
		entry,
		mode,
		setMode,
		viewport,
		setViewport,
		themeOverride,
		setThemeOverride,
		effectiveTheme,
		reloadKey,
		reload,
		activePartId,
		setActivePartId,
		selectPart,
		copied,
		copyError,
		copySource,
	};
}
