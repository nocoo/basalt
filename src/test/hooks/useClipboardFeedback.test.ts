import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useClipboardFeedback } from "@/hooks/useClipboardFeedback";

describe("useClipboardFeedback", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("copies text, exposes screen-reader announcement, and auto-resets after 2 seconds", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });

		const { result } = renderHook(() =>
			useClipboardFeedback({ copiedAnnouncement: "Page Markdown copied" }),
		);

		expect(result.current.status).toBe("idle");
		expect(result.current.copied).toBe(false);
		expect(result.current.announcement).toBe("");

		let ok = false;
		await act(async () => {
			ok = await result.current.copy("# Basalt");
		});

		expect(ok).toBe(true);
		expect(writeText).toHaveBeenCalledWith("# Basalt");
		expect(result.current.status).toBe("copied");
		expect(result.current.copied).toBe(true);
		expect(result.current.announcement).toBe("Page Markdown copied");

		act(() => {
			vi.advanceTimersByTime(1999);
		});
		expect(result.current.status).toBe("copied");

		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(result.current.status).toBe("idle");
		expect(result.current.copied).toBe(false);
		expect(result.current.announcement).toBe("");
	});

	it("supports per-call announcement overrides and resets the timer on rapid copies", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });

		const { result } = renderHook(() => useClipboardFeedback());

		await act(async () => {
			await result.current.copy("first", "First copied");
		});
		expect(result.current.announcement).toBe("First copied");

		act(() => {
			vi.advanceTimersByTime(1500);
		});

		await act(async () => {
			await result.current.copy("second", "Second copied");
		});
		expect(result.current.announcement).toBe("Second copied");

		act(() => {
			vi.advanceTimersByTime(1500);
		});
		expect(result.current.status).toBe("copied");

		act(() => {
			vi.advanceTimersByTime(500);
		});
		expect(result.current.status).toBe("idle");
	});

	it("catches clipboard rejections and auto-resets error status", async () => {
		const writeText = vi.fn().mockRejectedValue(new Error("denied"));
		Object.assign(navigator, { clipboard: { writeText } });

		const { result } = renderHook(() =>
			useClipboardFeedback({ errorAnnouncement: "Clipboard blocked" }),
		);

		let ok = true;
		await act(async () => {
			ok = await result.current.copy("secret");
		});

		expect(ok).toBe(false);
		expect(result.current.status).toBe("error");
		expect(result.current.copied).toBe(false);
		expect(result.current.announcement).toBe("Clipboard blocked");

		act(() => {
			vi.advanceTimersByTime(2000);
		});
		expect(result.current.status).toBe("idle");
		expect(result.current.announcement).toBe("");
	});

	it("clears timers cleanly on unmount and manual reset", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.assign(navigator, { clipboard: { writeText } });
		const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

		const { result, unmount } = renderHook(() => useClipboardFeedback());
		await act(async () => {
			await result.current.copy("text");
		});

		act(() => {
			result.current.reset();
		});
		expect(result.current.status).toBe("idle");

		await act(async () => {
			await result.current.copy("text-2");
		});
		unmount();
		expect(clearTimeoutSpy).toHaveBeenCalled();

		act(() => {
			vi.advanceTimersByTime(5000);
		});
		clearTimeoutSpy.mockRestore();
	});
});
