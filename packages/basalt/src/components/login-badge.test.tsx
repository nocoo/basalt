import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
	LoginBadge,
	LoginProviderButton,
	type LoginProviderKind,
	LoginScreen,
} from "./login-badge";

describe("LoginBadge", () => {
	it("renders the three-band visitor badge with default metadata and surface root", () => {
		const ref = createRef<HTMLDivElement>();
		const { container } = render(
			<LoginBadge
				ref={ref}
				brandName="Larky"
				brandLogo={<span data-testid="brand-logo">L</span>}
				roleLabel="ADMIN"
				badgeId="ID 2026-1218"
				mark={<img src="/mark.png" alt="" />}
				title="Welcome to Larky"
				subtitle="AI identity gateway"
				status="Microsoft Entra ID"
			>
				<LoginProviderButton provider="microsoft" />
			</LoginBadge>,
		);

		expect(ref.current).toBeInstanceOf(HTMLDivElement);
		const root = container.querySelector('[data-slot="login-badge"]');
		expect(root).toHaveAttribute("data-basalt-surface-root", "");
		expect(root).toHaveClass("basalt-login-badge", "bg-basalt-card");
		expect(screen.getByTestId("brand-logo")).toBeInTheDocument();
		expect(screen.getByText("Larky")).toBeInTheDocument();
		const roleBadge = screen.getByText("ADMIN");
		const idLabel = screen.getByText("ID 2026-1218");
		expect(roleBadge).toHaveClass("text-basalt-primary-foreground");
		expect(roleBadge.className).not.toContain("text-basalt-primary-foreground/");
		expect(idLabel).toHaveClass("text-basalt-primary-foreground");
		expect(idLabel.className).not.toContain("text-basalt-primary-foreground/");
		expect(screen.getByRole("heading", { level: 1, name: "Welcome to Larky" })).toBeInTheDocument();
		expect(screen.getByText("AI identity gateway")).toBeInTheDocument();
		expect(screen.getByText("Microsoft Entra ID")).toBeInTheDocument();
		expect(screen.queryByText(/HttpOnly Session/i)).not.toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-badge-mark"]')).toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-badge-emblem"]')).not.toBeInTheDocument();
	});

	it("generates a default UTC date badgeId, renders brand monogram fallback, and hides on mark={null}", () => {
		const { container, rerender } = render(
			<LoginBadge brandName="Atlas" roleLabel="" showBarcode={false} title="Sign in">
				<LoginProviderButton provider="google" />
			</LoginBadge>,
		);

		expect(screen.getByText(/^ID \d{4}-\d{4}$/)).toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-badge-mark"]')).not.toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-badge-emblem"]')).toHaveTextContent("A");
		expect(container.querySelector('[data-slot="login-badge-status"]')).not.toBeInTheDocument();

		rerender(
			<LoginBadge brandName="Atlas" roleLabel="" showBarcode={false} mark={null} title="Sign in">
				<LoginProviderButton provider="google" />
			</LoginBadge>,
		);
		expect(container.querySelector('[data-slot="login-badge-mark"]')).not.toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-badge-emblem"]')).not.toBeInTheDocument();
	});

	it("hides the metadata row when badgeId is empty and showBarcode is false", () => {
		const { container } = render(
			<LoginBadge brandName="Atlas" badgeId="" showBarcode={false} title="Sign in">
				<LoginProviderButton provider="sso" />
			</LoginBadge>,
		);

		expect(container.querySelector("svg[aria-hidden='true']")).toBeInTheDocument();
		expect(screen.queryByText(/^ID /)).not.toBeInTheDocument();
	});

	it("renders authentication errors inside a danger Banner alert", () => {
		render(
			<LoginBadge
				brandName="Atlas"
				title="Sign in"
				error="Access denied for this account."
				status="Entra ID Not Configured"
				statusTone="warning"
			>
				<LoginProviderButton provider="microsoft" disabled />
			</LoginBadge>,
		);

		expect(screen.getByRole("alert")).toHaveTextContent("Access denied for this account.");
		expect(screen.getByText("Entra ID Not Configured")).toBeInTheDocument();
	});

	it("supports neutral and danger status tones with pulse control", () => {
		const { container, rerender } = render(
			<LoginBadge brandName="Atlas" title="Sign in" status="Offline" statusTone="neutral">
				<LoginProviderButton provider="sso" />
			</LoginBadge>,
		);

		const dot = container.querySelector('[data-slot="login-badge-status"] span');
		expect(dot).toHaveClass("bg-basalt-muted-foreground");
		expect(dot).not.toHaveClass("animate-basalt-pulse");

		rerender(
			<LoginBadge
				brandName="Atlas"
				title="Sign in"
				status="Auth unavailable"
				statusTone="danger"
				statusPulse
			>
				<LoginProviderButton provider="sso" />
			</LoginBadge>,
		);
		expect(container.querySelector('[data-slot="login-badge-status"] span')).toHaveClass(
			"bg-basalt-danger",
			"animate-basalt-pulse",
		);
	});
});

describe("LoginScreen", () => {
	it("renders full-viewport main landmark with actions, ambient glow, and footer", () => {
		const ref = createRef<HTMLElement>();
		const { container } = render(
			<LoginScreen
				ref={ref}
				actions={<button type="button">Theme</button>}
				footer={<span>Private workspace</span>}
			>
				<LoginBadge brandName="Atlas" title="Sign in">
					<LoginProviderButton provider="google" />
				</LoginBadge>
			</LoginScreen>,
		);

		expect(ref.current?.tagName).toBe("MAIN");
		expect(container.querySelector(".basalt-login-glow")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
		expect(screen.getByText("Private workspace")).toBeInTheDocument();
	});

	it("can disable ambient glow and omit actions/footer", () => {
		const { container } = render(
			<LoginScreen ambientGlow={false}>
				<LoginBadge brandName="Atlas" title="Sign in">
					<LoginProviderButton provider="google" />
				</LoginBadge>
			</LoginScreen>,
		);

		expect(container.querySelector(".basalt-login-glow")).not.toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-screen-actions"]')).not.toBeInTheDocument();
		expect(container.querySelector('[data-slot="login-screen-footer"]')).not.toBeInTheDocument();
	});
});

describe("LoginProviderButton", () => {
	const providers: Array<[LoginProviderKind, string]> = [
		["microsoft", "Sign in with Microsoft"],
		["google", "Sign in with Google"],
		["github", "Sign in with GitHub"],
		["cloudflare", "Sign in with Cloudflare"],
		["passkey", "Sign in with Passkey"],
		["sso", "Sign in with SSO"],
	];

	it.each(providers)("renders quiet outline button for %s provider", (provider, label) => {
		const onClick = vi.fn();
		render(<LoginProviderButton provider={provider} onClick={onClick} />);
		const button = screen.getByRole("button", { name: label });
		expect(button).toHaveClass("w-full");
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("supports custom label, custom icon, secondary variant, and default fallback label", () => {
		const { rerender } = render(
			<LoginProviderButton variant="secondary" icon={<span data-testid="custom-icon">*</span>}>
				Continue with Enterprise IdP
			</LoginProviderButton>,
		);

		expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "*Continue with Enterprise IdP" }),
		).toBeInTheDocument();

		rerender(<LoginProviderButton />);
		expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
	});

	it("renders native anchor when href is provided and blocks activation when disabled or loading", () => {
		const { rerender } = render(<LoginProviderButton provider="google" href="/api/auth/google" />);

		const link = screen.getByRole("link", { name: "Sign in with Google" });
		expect(link).toHaveAttribute("href", "/api/auth/google");

		rerender(<LoginProviderButton provider="google" href="/api/auth/google" disabled />);
		const disabledAnchor = screen.getByText("Sign in with Google").closest("a");
		expect(disabledAnchor).toHaveAttribute("aria-disabled", "true");
		expect(disabledAnchor).not.toHaveAttribute("href");
		const clickEvent = new MouseEvent("click", { bubbles: true, cancelable: true });
		disabledAnchor?.dispatchEvent(clickEvent);
		expect(clickEvent.defaultPrevented).toBe(true);
	});
});
