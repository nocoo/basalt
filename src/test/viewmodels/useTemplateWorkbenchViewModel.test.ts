import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getTemplateBySlug } from "@/lib/template-catalog";
import { useTemplateWorkbenchViewModel } from "@/viewmodels/useTemplateWorkbenchViewModel";

afterEach(() => {
	vi.useRealTimers();
});

describe("useTemplateWorkbenchViewModel", () => {
	it("manages mode, viewport, local theme override, reload, and active part selection", () => {
		const { result, rerender } = renderHook(
			({
				slug,
				siteTheme,
				defaultViewport,
			}: {
				slug: "agent-workspace" | "ops-inbox";
				siteTheme: "light" | "dark";
				defaultViewport?: "desktop" | "tablet" | "mobile";
			}) => useTemplateWorkbenchViewModel(slug, siteTheme, defaultViewport),
			{
				initialProps: {
					slug: "agent-workspace",
					siteTheme: "light",
					defaultViewport: "desktop",
				},
			},
		);

		expect(result.current.entry?.slug).toBe("agent-workspace");
		expect(result.current.mode).toBe("preview");
		expect(result.current.viewport).toBe("desktop");
		expect(result.current.themeOverride).toBe("site");
		expect(result.current.effectiveTheme).toBe("light");
		expect(result.current.reloadKey).toBe(0);
		expect(result.current.activePartId).toBe("agent-sidebar");

		act(() => {
			result.current.setMode("code");
			result.current.setViewport("mobile");
			result.current.setThemeOverride("dark");
			result.current.reload();
			result.current.reload();
		});
		expect(result.current.mode).toBe("code");
		expect(result.current.viewport).toBe("mobile");
		expect(result.current.effectiveTheme).toBe("dark");
		expect(result.current.reloadKey).toBe(2);

		act(() => {
			result.current.selectPart("agent-approval");
		});
		expect(result.current.mode).toBe("preview");
		expect(result.current.activePartId).toBe("agent-approval");

		rerender({ slug: "ops-inbox", siteTheme: "dark", defaultViewport: "mobile" });
		expect(result.current.entry?.slug).toBe("ops-inbox");
		expect(result.current.activePartId).toBe("ops-sidebar");
		expect(result.current.viewport).toBe("mobile");
		expect(result.current.themeOverride).toBe("site");
		expect(result.current.effectiveTheme).toBe("dark");
	});

	it("copies standalone source, auto-resets after 2s, clears timer on unmount/slug change, and reports failures", async () => {
		vi.useFakeTimers();
		const { result, rerender, unmount } = renderHook(
			({ slug }: { slug: "ops-inbox" | "agent-workspace" }) =>
				useTemplateWorkbenchViewModel(slug, "light"),
			{ initialProps: { slug: "ops-inbox" } },
		);
		const write = vi.fn().mockResolvedValue(undefined);
		await act(() => result.current.copySource(write));
		expect(write).toHaveBeenCalledWith(getTemplateBySlug("ops-inbox")?.consumerSource);
		expect(result.current.copied).toBe(true);
		expect(result.current.copyError).toBe(false);

		act(() => vi.advanceTimersByTime(1999));
		expect(result.current.copied).toBe(true);
		act(() => vi.advanceTimersByTime(1));
		expect(result.current.copied).toBe(false);

		await act(() => result.current.copySource(write));
		expect(result.current.copied).toBe(true);
		rerender({ slug: "agent-workspace" });
		expect(result.current.copied).toBe(false);
		expect(vi.getTimerCount()).toBe(0);

		await act(() =>
			result.current.copySource(vi.fn().mockRejectedValue(new Error("clipboard denied"))),
		);
		expect(result.current.copied).toBe(false);
		expect(result.current.copyError).toBe(true);

		const clipboard = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText: clipboard },
		});
		await act(() => result.current.copySource());
		expect(clipboard).toHaveBeenCalledOnce();
		expect(result.current.copied).toBe(true);
		expect(result.current.copyError).toBe(false);

		unmount();
		expect(vi.getTimerCount()).toBe(0);

		const unknown = renderHook(() =>
			useTemplateWorkbenchViewModel("unknown" as "ops-inbox", "light"),
		);
		await act(() => unknown.result.current.copySource(write));
		expect(unknown.result.current.copyError).toBe(true);
	});
});
