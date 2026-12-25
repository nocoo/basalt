import { useCallback, useEffect, useRef, useState } from "react";

const SCROLL_SETTLE_MS = 150;
const BOTTOM_PX = 8;

function isDocumentScrollMode(scroller: HTMLElement): boolean {
	return (
		getComputedStyle(scroller).overflowY === "visible" &&
		document.documentElement.scrollHeight > window.innerHeight
	);
}

function scrollParent(): HTMLElement | null {
	const el = document.querySelector<HTMLElement>("[data-doc-scroll]");
	if (!el || isDocumentScrollMode(el)) {
		return null;
	}
	return el;
}

function sectionOffset(scroller: HTMLElement | null): number {
	const root = scroller ?? document;
	const bar = root.querySelector("[data-doc-toc-bar]");
	const barHeight = bar?.getBoundingClientRect().height ?? 0;
	if (!scroller) {
		return barHeight;
	}
	return barHeight + (Number.parseFloat(getComputedStyle(scroller).paddingTop) || 0);
}

export function scrollToDocSection(id: string, behavior?: ScrollBehavior) {
	const section = document.getElementById(id);
	if (!section) return;
	const resolvedBehavior =
		behavior ??
		(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
	const scroller = scrollParent();
	if (scroller) {
		scroller.scrollTo({
			top:
				scroller.scrollTop +
				section.getBoundingClientRect().top -
				scroller.getBoundingClientRect().top -
				sectionOffset(scroller),
			behavior: resolvedBehavior,
		});
	} else {
		section.scrollIntoView({ behavior: resolvedBehavior, block: "start" });
	}
}

function pickActiveId(ids: string[]): string {
	const ordered = ids
		.map((id) => document.getElementById(id))
		.filter((el): el is HTMLElement => el !== null);
	if (ordered.length === 0) {
		return ids[0] ?? "";
	}
	const scroller = scrollParent();
	if (scroller) {
		if (
			scroller.scrollHeight > scroller.clientHeight &&
			scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - BOTTOM_PX
		) {
			return ordered[ordered.length - 1].id;
		}
	} else {
		const doc = document.documentElement;
		if (doc.scrollHeight <= window.innerHeight && window.scrollY === 0) {
			return ordered[0].id;
		}
		if (
			doc.scrollHeight > window.innerHeight &&
			window.scrollY + window.innerHeight >= doc.scrollHeight - BOTTOM_PX
		) {
			return ordered[ordered.length - 1].id;
		}
	}
	const hasLayout = ordered.some((el) => {
		const rect = el.getBoundingClientRect();
		return rect.top !== 0 || rect.height !== 0;
	});
	if (!hasLayout) {
		return ordered[0].id;
	}
	const line = (scroller?.getBoundingClientRect().top ?? 0) + sectionOffset(scroller);
	let current = ordered[0].id;
	for (const el of ordered) {
		if (el.getBoundingClientRect().top <= line + 1) {
			current = el.id;
		} else {
			break;
		}
	}
	return current;
}

export function useDocTocActiveId(ids: string[]) {
	const [activeId, setActiveId] = useState(ids[0] ?? "");
	const pinned = useRef(false);
	const idsKey = ids.join("\0");

	useEffect(() => {
		const tracked = idsKey.split("\0").filter(Boolean);
		const scroller = scrollParent();
		const scrollTarget: EventTarget = scroller ?? window;
		let frame = 0;
		const update = () => {
			if (pinned.current) {
				return;
			}
			const next = pickActiveId(tracked);
			if (next) {
				setActiveId(next);
			}
		};
		const onScroll = () => {
			if (frame) {
				return;
			}
			frame = window.requestAnimationFrame(() => {
				frame = 0;
				update();
			});
		};
		scrollTarget.addEventListener("scroll", onScroll, { passive: true });
		update();
		return () => {
			scrollTarget.removeEventListener("scroll", onScroll);
			if (frame) {
				window.cancelAnimationFrame(frame);
			}
		};
	}, [idsKey]);

	const settleTimer = useRef<number | undefined>(undefined);
	const cancelUnpin = useRef<(() => void) | null>(null);

	const selectSection = useCallback((id: string) => {
		cancelUnpin.current?.();
		pinned.current = true;
		setActiveId(id);
		const scrollTarget: EventTarget = scrollParent() ?? window;
		const arm = () => {
			window.clearTimeout(settleTimer.current);
			settleTimer.current = window.setTimeout(() => {
				cancelUnpin.current?.();
				pinned.current = false;
			}, SCROLL_SETTLE_MS);
		};
		scrollTarget.addEventListener("scroll", arm, { passive: true });
		cancelUnpin.current = () => {
			window.clearTimeout(settleTimer.current);
			scrollTarget.removeEventListener("scroll", arm);
			cancelUnpin.current = null;
		};
		arm();
	}, []);

	useEffect(() => () => cancelUnpin.current?.(), []);

	useEffect(() => {
		const known = new Set(idsKey.split("\0").filter(Boolean));
		const syncHash = () => {
			const id = decodeURIComponent(window.location.hash.slice(1));
			if (id && known.has(id)) {
				selectSection(id);
			}
		};
		syncHash();
		window.addEventListener("hashchange", syncHash);
		return () => window.removeEventListener("hashchange", syncHash);
	}, [idsKey, selectSection]);

	return { activeId, selectSection };
}
