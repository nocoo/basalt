import { render } from "@testing-library/react";
import { isValidElement, type ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Check, CircleAlert, Info, Loader2, TriangleAlert } from "../utils/internal-icons";
import { Toaster, toast } from "./toast";

vi.mock("sonner", async (importOriginal) => {
	const actual = await importOriginal<typeof import("sonner")>();
	const success = vi.fn();
	const error = vi.fn();
	const warning = vi.fn();
	const info = vi.fn();
	const loading = vi.fn();
	const promise = vi.fn((_p, _d) => ({ unwrap: () => Promise.resolve(undefined) }));
	const dismiss = vi.fn();
	const fn = Object.assign(vi.fn(), { success, error, warning, info, loading, promise, dismiss });
	const Sonner = vi.fn(() => null);
	return { ...actual, toast: fn, Toaster: Sonner };
});

async function mockedSonner() {
	const { toast: sonnerToast } = await import("sonner");
	return {
		base: vi.mocked(sonnerToast),
		success: vi.mocked(sonnerToast.success),
		error: vi.mocked(sonnerToast.error),
		warning: vi.mocked(sonnerToast.warning),
		info: vi.mocked(sonnerToast.info),
		loading: vi.mocked(sonnerToast.loading),
		promise: vi.mocked(sonnerToast.promise),
		dismiss: vi.mocked(sonnerToast.dismiss),
	};
}

async function mockedSonnerToaster() {
	return vi.mocked(await import("sonner")).Toaster;
}

function payloadOf(spy: { mock: { calls: unknown[][] } }) {
	return spy.mock.calls[0]?.[1] as Record<string, unknown>;
}

function expectIconType(icon: unknown, type: unknown) {
	expect(isValidElement(icon) && (icon as ReactElement).type === type).toBe(true);
}

describe("toast", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("exports a callable toast function", () => {
		expect(typeof toast).toBe("function");
		expect(toast.success).toBeTypeOf("function");
		expect(toast.danger).toBeTypeOf("function");
		expect(toast.warning).toBeTypeOf("function");
		expect(toast.info).toBeTypeOf("function");
		expect(toast.loading).toBeTypeOf("function");
		expect(toast.promise).toBeTypeOf("function");
		expect(toast.dismiss).toBeTypeOf("function");
	});

	it("renders Toaster", () => {
		render(<Toaster />);
	});

	it("passes close, icon, and tone into sonner", async () => {
		const { toast: sonnerToast } = await import("sonner");
		toast.success("Deployed", { close: false, icon: false, description: "Shipped." });
		expect(sonnerToast.success).toHaveBeenCalledWith(
			"Deployed",
			expect.objectContaining({
				closeButton: false,
				icon: null,
				description: "Shipped.",
			}),
		);
	});

	it("calls the base sonner toast from the default callable", async () => {
		const sonner = await mockedSonner();
		toast("Saved");
		expect(sonner.base).toHaveBeenCalledTimes(1);
		expect(sonner.base).toHaveBeenCalledWith(
			"Saved",
			expect.objectContaining({
				closeButton: true,
				className: "bg-basalt-popover",
			}),
		);
		expect(payloadOf(sonner.base).icon).toBeUndefined();
		expect(sonner.success).not.toHaveBeenCalled();
		expect(sonner.error).not.toHaveBeenCalled();
		expect(sonner.warning).not.toHaveBeenCalled();
		expect(sonner.info).not.toHaveBeenCalled();
	});

	it("dispatches success to sonner.success with popover surface and success icon tint", async () => {
		const sonner = await mockedSonner();
		toast.success("Ready");
		expect(sonner.success).toHaveBeenCalledTimes(1);
		const payload = payloadOf(sonner.success);
		expect(payload.closeButton).toBe(true);
		expect(payload.className).toContain("bg-basalt-popover");
		expect(payload.className).toContain("[&_[data-icon]]:text-basalt-success");
		expect(payload.className).not.toContain("heatmap");
		expect(payload.className).not.toContain("-tint");
		expectIconType(payload.icon, Check);
		expect(sonner.base).not.toHaveBeenCalled();
		expect(sonner.error).not.toHaveBeenCalled();
	});

	it("dispatches danger to sonner.error with popover surface and danger icon tint", async () => {
		const sonner = await mockedSonner();
		toast.danger("Failed");
		expect(sonner.error).toHaveBeenCalledTimes(1);
		const payload = payloadOf(sonner.error);
		expect(payload.closeButton).toBe(true);
		expect(payload.className).toContain("bg-basalt-popover");
		expect(payload.className).toContain("[&_[data-icon]]:text-basalt-danger");
		expect(payload.className).not.toContain("-tint");
		expectIconType(payload.icon, CircleAlert);
		expect(sonner.base).not.toHaveBeenCalled();
		expect(sonner.success).not.toHaveBeenCalled();
	});

	it("dispatches warning to sonner.warning with popover surface and warning icon tint", async () => {
		const sonner = await mockedSonner();
		toast.warning("Careful");
		expect(sonner.warning).toHaveBeenCalledTimes(1);
		const payload = payloadOf(sonner.warning);
		expect(payload.closeButton).toBe(true);
		expect(payload.className).toContain("bg-basalt-popover");
		expect(payload.className).toContain("[&_[data-icon]]:text-basalt-warning");
		expect(payload.className).not.toContain("-tint");
		expectIconType(payload.icon, TriangleAlert);
		expect(sonner.base).not.toHaveBeenCalled();
		expect(sonner.info).not.toHaveBeenCalled();
	});

	it("dispatches info to sonner.info with popover surface and info icon tint", async () => {
		const sonner = await mockedSonner();
		toast.info("Note");
		expect(sonner.info).toHaveBeenCalledTimes(1);
		const payload = payloadOf(sonner.info);
		expect(payload.closeButton).toBe(true);
		expect(payload.className).toContain("bg-basalt-popover");
		expect(payload.className).toContain("[&_[data-icon]]:text-basalt-info");
		expect(payload.className).not.toContain("-tint");
		expectIconType(payload.icon, Info);
		expect(sonner.base).not.toHaveBeenCalled();
		expect(sonner.warning).not.toHaveBeenCalled();
	});

	it("dispatches loading with spinner icon and respects close/icon overrides", async () => {
		const sonner = await mockedSonner();
		toast.loading("Saving");
		expect(sonner.loading).toHaveBeenCalledTimes(1);
		const payload = payloadOf(sonner.loading);
		expect(payload.closeButton).toBe(true);
		expect(payload.className).toBe("bg-basalt-popover");
		expectIconType(payload.icon, Loader2);
		expect((payload.icon as ReactElement<{ className?: string }>).props.className).toContain(
			"motion-reduce:animate-none",
		);

		sonner.loading.mockClear();
		toast.loading("Quiet", { close: false, icon: false });
		expect(sonner.loading).toHaveBeenCalledWith(
			"Quiet",
			expect.objectContaining({ closeButton: false, icon: null }),
		);
	});

	it("forwards promise handler, closeButton, and popover class to sonner.promise", async () => {
		const sonner = await mockedSonner();
		const pending = Promise.resolve("ok");
		const result = toast.promise(pending, {
			loading: "Working...",
			success: "Done",
			error: "Failed",
		});
		expect(sonner.promise).toHaveBeenCalledTimes(1);
		expect(sonner.promise).toHaveBeenCalledWith(
			pending,
			expect.objectContaining({
				loading: "Working...",
				success: "Done",
				error: "Failed",
				closeButton: true,
				className: "bg-basalt-popover",
			}),
		);
		expect(result).toHaveProperty("unwrap");
	});

	it("defaults closeButton to true and honors explicit false", async () => {
		const sonner = await mockedSonner();
		toast("Open");
		expect(payloadOf(sonner.base).closeButton).toBe(true);
		sonner.base.mockClear();
		toast("Shut", { close: false });
		expect(sonner.base).toHaveBeenCalledWith(
			"Shut",
			expect.objectContaining({ closeButton: false }),
		);
		expect(sonner.success).not.toHaveBeenCalled();
	});

	it("keeps custom icons and suppresses icons when false", async () => {
		const sonner = await mockedSonner();
		const custom = <span data-icon="custom" />;
		toast.info("Custom", { icon: custom });
		expect(sonner.info).toHaveBeenCalledWith("Custom", expect.objectContaining({ icon: custom }));
		expect(payloadOf(sonner.info).icon).toBe(custom);
		sonner.info.mockClear();
		toast.danger("Quiet", { icon: false });
		expect(sonner.error).toHaveBeenCalledWith("Quiet", expect.objectContaining({ icon: null }));
	});

	it("forwards description, action, duration, and id", async () => {
		const sonner = await mockedSonner();
		const action = { label: "Undo", onClick: vi.fn() };
		toast.warning("Kept", {
			description: "Details",
			action,
			duration: 4000,
			id: "toast-kept",
		});
		expect(sonner.warning).toHaveBeenCalledTimes(1);
		expect(sonner.warning).toHaveBeenCalledWith(
			"Kept",
			expect.objectContaining({
				description: "Details",
				action,
				duration: 4000,
				id: "toast-kept",
				closeButton: true,
			}),
		);
		expect(sonner.error).not.toHaveBeenCalled();
	});

	it("forwards dismiss to sonner.dismiss", async () => {
		const sonner = await mockedSonner();
		toast.dismiss();
		expect(sonner.dismiss).toHaveBeenCalledTimes(1);
		expect(sonner.dismiss).toHaveBeenCalledWith();
		sonner.dismiss.mockClear();
		toast.dismiss("toast-kept");
		expect(sonner.dismiss).toHaveBeenCalledWith("toast-kept");
	});

	it("defaults Toaster closeButton to true and forwards explicit props", async () => {
		const SonnerToaster = await mockedSonnerToaster();
		render(<Toaster />);
		expect(SonnerToaster).toHaveBeenCalledWith(
			expect.objectContaining({
				closeButton: true,
				mobileOffset: {
					top: "calc(var(--basalt-space-4) + var(--basalt-safe-top))",
					right: "calc(var(--basalt-space-4) + var(--basalt-safe-right))",
					bottom: "calc(var(--basalt-space-4) + var(--basalt-safe-bottom))",
					left: "calc(var(--basalt-space-4) + var(--basalt-safe-left))",
				},
				icons: expect.objectContaining({
					loading: expect.objectContaining({
						props: expect.objectContaining({
							className: expect.stringContaining("motion-reduce:animate-none"),
						}),
					}),
				}),
				toastOptions: expect.objectContaining({
					unstyled: true,
					classNames: expect.objectContaining({
						toast: expect.stringMatching(/px-basalt-card\b.*basalt-leading-banner/),
						description: expect.stringContaining("text-basalt-base"),
						actionButton: expect.stringMatching(/basalt-action.*rounded-basalt-md/),
						error: "bg-basalt-popover [&_[data-icon]]:text-basalt-danger",
					}),
				}),
			}),
			undefined,
		);
		SonnerToaster.mockClear();
		render(<Toaster closeButton={false} position="top-center" />);
		expect(SonnerToaster).toHaveBeenCalledWith(
			expect.objectContaining({
				closeButton: false,
				position: "top-center",
			}),
			undefined,
		);
	});
});
