import { useCallback, useEffect, useRef, useState } from "react";

export type ClipboardFeedbackStatus = "idle" | "copied" | "error";

export interface UseClipboardFeedbackOptions {
	resetDelayMs?: number;
	copiedAnnouncement?: string;
	errorAnnouncement?: string;
}

export interface UseClipboardFeedbackResult {
	status: ClipboardFeedbackStatus;
	copied: boolean;
	announcement: string;
	copy: (text: string, customCopiedAnnouncement?: string) => Promise<boolean>;
	reset: () => void;
}

const DEFAULT_RESET_DELAY_MS = 2000;
const DEFAULT_COPIED_ANNOUNCEMENT = "Copied to clipboard";
const DEFAULT_ERROR_ANNOUNCEMENT = "Failed to copy to clipboard";

export function useClipboardFeedback(
	options: UseClipboardFeedbackOptions = {},
): UseClipboardFeedbackResult {
	const {
		resetDelayMs = DEFAULT_RESET_DELAY_MS,
		copiedAnnouncement = DEFAULT_COPIED_ANNOUNCEMENT,
		errorAnnouncement = DEFAULT_ERROR_ANNOUNCEMENT,
	} = options;
	const [status, setStatus] = useState<ClipboardFeedbackStatus>("idle");
	const [announcement, setAnnouncement] = useState("");
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const mountedRef = useRef(true);

	const clearTimer = useCallback(() => {
		if (timerRef.current !== null) {
			clearTimeout(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			clearTimer();
		};
	}, [clearTimer]);

	const reset = useCallback(() => {
		clearTimer();
		if (!mountedRef.current) {
			return;
		}
		setStatus("idle");
		setAnnouncement("");
	}, [clearTimer]);

	const scheduleReset = useCallback(() => {
		clearTimer();
		timerRef.current = setTimeout(() => {
			timerRef.current = null;
			if (!mountedRef.current) {
				return;
			}
			setStatus("idle");
			setAnnouncement("");
		}, resetDelayMs);
	}, [clearTimer, resetDelayMs]);

	const copy = useCallback(
		async (text: string, customCopiedAnnouncement?: string): Promise<boolean> => {
			clearTimer();
			try {
				if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
					throw new Error("Clipboard API unavailable");
				}
				await navigator.clipboard.writeText(text);
				if (!mountedRef.current) {
					return true;
				}
				setStatus("copied");
				setAnnouncement(customCopiedAnnouncement ?? copiedAnnouncement);
				scheduleReset();
				return true;
			} catch {
				if (!mountedRef.current) {
					return false;
				}
				setStatus("error");
				setAnnouncement(errorAnnouncement);
				scheduleReset();
				return false;
			}
		},
		[clearTimer, copiedAnnouncement, errorAnnouncement, scheduleReset],
	);

	return {
		status,
		copied: status === "copied",
		announcement,
		copy,
		reset,
	};
}
