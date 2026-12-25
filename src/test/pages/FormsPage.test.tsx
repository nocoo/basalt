import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import FormsPage from "@/pages/FormsPage";

afterEach(() => {
	vi.useRealTimers();
});

describe("FormsPage", () => {
	it("dogfoods Field, SensitiveInput, UploadQueue, and accessible switch labeling", () => {
		render(<FormsPage />);

		expect(screen.getByRole("heading", { level: 1, name: "Forms" })).toBeInTheDocument();
		expect(screen.getByRole("form", { name: "Profile Form" })).toHaveClass("space-y-basalt-layout");
		expect(screen.getByRole("form", { name: "Security" })).toHaveClass("space-y-basalt-layout");
		expect(screen.getByRole("form", { name: "Newsletter" })).toHaveClass("space-y-basalt-layout");

		const firstName = screen.getByRole("textbox", { name: "First name" });
		expect(firstName).toBeRequired();
		const location = screen.getByRole("textbox", { name: /^Location\s*\(optional\)$/ });
		expect(location.closest('[data-slot="input-group"]')).not.toBeNull();

		const password = screen.getByLabelText("Password");
		expect(password).toHaveAttribute("placeholder", "Minimum 8 characters");
		expect(password).toHaveAttribute("type", "password");
		fireEvent.click(screen.getByRole("button", { name: "Show password" }));
		expect(password).toHaveAttribute("type", "text");
		fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
		expect(password).toHaveAttribute("type", "password");

		const confirm = screen.getByLabelText("Confirm password");
		expect(confirm).toHaveAttribute("placeholder", "Re-enter new password");

		const twoFactorSwitch = screen.getByRole("switch", { name: "Two-factor authentication" });
		expect(twoFactorSwitch).toBeChecked();
		fireEvent.click(screen.getByText("Two-factor authentication"));
		expect(twoFactorSwitch).not.toBeChecked();

		expect(screen.getByRole("button", { name: "Save profile" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Update security" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Subscribe" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Browse files: File Upload" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "View details" })).toBeInTheDocument();
	});

	it("renders field-level errors with aria-invalid and clears them immediately on edit", () => {
		render(<FormsPage />);

		fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
		const firstName = screen.getByRole("textbox", { name: "First name" });
		expect(firstName).toHaveAttribute("aria-invalid", "true");
		expect(firstName).toHaveAttribute("aria-describedby", "profile-first-error");
		expect(screen.getByText("Enter a first name.")).toHaveAttribute("role", "alert");
		fireEvent.change(firstName, { target: { value: "Alex" } });
		expect(firstName).not.toHaveAttribute("aria-invalid", "true");
		expect(screen.queryByText("Enter a first name.")).not.toBeInTheDocument();

		const password = screen.getByLabelText("Password");
		const confirm = screen.getByLabelText("Confirm password");
		fireEvent.change(password, { target: { value: "short" } });
		fireEvent.change(confirm, { target: { value: "other" } });
		fireEvent.click(screen.getByRole("button", { name: "Update security" }));
		expect(password).toHaveAttribute("aria-invalid", "true");
		expect(confirm).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
		expect(screen.getByText("Passwords must match.")).toBeInTheDocument();
		fireEvent.change(password, { target: { value: "long-enough" } });
		expect(password).not.toHaveAttribute("aria-invalid", "true");
		expect(confirm).not.toHaveAttribute("aria-invalid", "true");
	});

	it("keeps uploads removable via UploadQueue and shows clean empty details state", () => {
		vi.useFakeTimers();
		const { container } = render(<FormsPage />);

		fireEvent.click(screen.getByRole("button", { name: "View details" }));
		expect(
			screen.getByText("Submit any form on this page to inspect its local payload."),
		).toBeInTheDocument();
		expect(container.querySelector("pre")).toBeNull();

		const input = container.querySelector('input[type="file"]');
		if (!input) throw new Error("Missing upload input");
		expect(screen.getByText("No files uploaded yet.")).toBeInTheDocument();
		fireEvent.change(input, {
			target: { files: [new File(["pdf"], "receipt.pdf", { type: "application/pdf" })] },
		});
		const queue = screen.getByRole("list", { name: "Uploaded files" });
		expect(within(queue).getByText("receipt.pdf")).toBeInTheDocument();

		const oversized = new File(["pdf"], "oversized.pdf", { type: "application/pdf" });
		Object.defineProperty(oversized, "size", { value: 4 * 1024 * 1024 + 1 });
		fireEvent.change(input, { target: { files: [oversized] } });
		expect(screen.getByRole("alert")).toHaveTextContent("File exceeds the size limit");

		fireEvent.change(input, {
			target: { files: [new File(["text"], "invalid.txt", { type: "text/plain" })] },
		});
		expect(screen.getByRole("alert")).toHaveTextContent("File type is not accepted");

		fireEvent.click(screen.getByRole("button", { name: "Remove receipt.pdf" }));
		expect(screen.queryByRole("list", { name: "Uploaded files" })).not.toBeInTheDocument();
		expect(screen.getByText("No files uploaded yet.")).toBeInTheDocument();

		const newsletterForm = screen.getByRole("form", { name: "Newsletter" });
		fireEvent.change(within(newsletterForm).getByRole("textbox", { name: "Email" }), {
			target: { value: "alex@basalt.app" },
		});
		fireEvent.click(
			within(newsletterForm).getByRole("checkbox", {
				name: "I agree to receive product updates.",
			}),
		);
		fireEvent.click(within(newsletterForm).getByRole("button", { name: "Subscribe" }));
		act(() => vi.advanceTimersByTime(500));
		expect(container.querySelector("pre")).toHaveTextContent("alex@basalt.app");
		expect(container.querySelector("pre")).not.toHaveTextContent('"profile": null');
	});
});
