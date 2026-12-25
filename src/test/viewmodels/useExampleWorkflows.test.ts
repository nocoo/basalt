import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDemoSubmission } from "@/viewmodels/useDemoSubmission";
import { useFormsViewModel } from "@/viewmodels/useFormsViewModel";

describe("local example service lifecycle", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());
	it("keeps the submitted snapshot, rejects duplicate submits, and retries a failure", () => {
		const { result } = renderHook(() => useDemoSubmission<{ name: string }>());
		act(() => result.current.retry());
		expect(result.current.status).toBe("idle");
		act(() => result.current.setFailNext(true));
		act(() => {
			expect(result.current.submit({ name: "Alex" })).toBe(true);
			expect(result.current.submit({ name: "Duplicate" })).toBe(false);
		});
		expect(result.current.status).toBe("pending");
		expect(result.current.failNext).toBe(false);
		act(() => vi.advanceTimersByTime(500));
		expect(result.current.status).toBe("error");
		expect(result.current.result).toBeNull();
		act(() => result.current.retry());
		act(() => vi.advanceTimersByTime(500));
		expect(result.current.result).toEqual({ name: "Alex" });
		expect(result.current.status).toBe("success");
	});
	it("cancels pending work, preserves the last saved result, and clears timers on unmount", () => {
		const { result, unmount } = renderHook(() => useDemoSubmission<string>());
		act(() => result.current.submit("saved"));
		act(() => vi.advanceTimersByTime(500));
		act(() => result.current.submit("cancelled"));
		act(() => result.current.cancel());
		act(() => vi.advanceTimersByTime(500));
		expect(result.current.result).toBe("saved");
		expect(result.current.status).toBe("idle");
		act(() => result.current.cancel());
		act(() => result.current.submit("unmounted"));
		unmount();
		expect(vi.getTimerCount()).toBe(0);
	});
	it("validates fields, clears errors on edit, manages upload removal, and omits null payloads", () => {
		const { result } = renderHook(() => useFormsViewModel());
		expect(result.current.hasSubmissions).toBe(false);

		act(() => {
			expect(
				result.current.submitProfile({
					firstName: "",
					lastName: " ",
					email: "invalid",
					location: "",
				}),
			).toBe(false);
		});
		expect(result.current.profileErrors.firstName).toBe("Enter a first name.");
		expect(result.current.profileErrors.lastName).toBe("Enter a last name.");
		expect(result.current.profileErrors.email).toBe("Enter a valid email address.");

		act(() => result.current.clearProfileError("firstName"));
		expect(result.current.profileErrors.firstName).toBeUndefined();

		act(() => {
			expect(
				result.current.submitProfile({
					firstName: "Alex",
					lastName: "Johnson",
					email: "alex@basalt.app",
					location: "San Francisco",
				}),
			).toBe(true);
		});
		act(() => vi.advanceTimersByTime(500));
		expect(result.current.profile.result).toEqual({
			firstName: "Alex",
			lastName: "Johnson",
			email: "alex@basalt.app",
			location: "San Francisco",
		});

		act(() => {
			expect(result.current.updateSecurity("short", "", false)).toBe(false);
		});
		expect(result.current.securityErrors.password).toBe("Use at least 8 characters.");
		expect(result.current.securityErrors.confirmation).toBe("Re-enter your new password.");

		act(() => {
			expect(result.current.updateSecurity("long-enough", "different", false)).toBe(false);
		});
		expect(result.current.securityErrors.password).toBeUndefined();
		expect(result.current.securityErrors.confirmation).toBe("Passwords must match.");
		expect(result.current.security.status).toBe("idle");

		act(() => result.current.clearSecurityError("password"));
		expect(result.current.securityErrors.confirmation).toBeUndefined();

		act(() => {
			expect(result.current.updateSecurity("long-enough", "long-enough", true)).toBe(true);
		});
		act(() => vi.advanceTimersByTime(500));
		expect(result.current.security.result).toEqual({ twoFactor: true });

		act(() => {
			expect(result.current.submitNewsletter("bad-email", false)).toBe(false);
		});
		expect(result.current.newsletterErrors.email).toBe("Enter a valid email address.");
		expect(result.current.newsletterErrors.consent).toBe(
			"Confirm that you want to receive updates.",
		);
		act(() => result.current.clearNewsletterError("consent"));
		expect(result.current.newsletterErrors.consent).toBeUndefined();

		act(() => {
			result.current.addFiles([{ name: "report.pdf", size: 1024 }]);
			result.current.setDetailsOpen(true);
		});
		expect(result.current.files).toHaveLength(1);
		expect(result.current.files[0]).toMatchObject({
			name: "report.pdf",
			size: 1024,
			status: "success",
		});
		act(() => result.current.removeFile(result.current.files[0].id));
		expect(result.current.files).toEqual([]);
		expect(result.current.detailsOpen).toBe(true);
		expect(result.current.hasSubmissions).toBe(true);
		expect(result.current.submittedPayload).toEqual({
			profile: {
				firstName: "Alex",
				lastName: "Johnson",
				email: "alex@basalt.app",
				location: "San Francisco",
			},
			security: { twoFactor: true },
		});
	});
});
