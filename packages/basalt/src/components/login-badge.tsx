import {
	type AnchorHTMLAttributes,
	type ButtonHTMLAttributes,
	forwardRef,
	type HTMLAttributes,
	type ReactNode,
} from "react";
import { cn } from "../utils/cn";
import { Banner } from "./banner";
import { Button } from "./button";

export type LoginBadgeStatusTone = "success" | "warning" | "danger" | "neutral";

export type LoginProviderKind =
	"microsoft" | "google" | "github" | "cloudflare" | "passkey" | "sso";

const BARCODE_SEGMENTS: ReadonlyArray<{ x: number; width: number; opacity: number }> = (() => {
	const widths = [2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1];
	const segments: Array<{ x: number; width: number; opacity: number }> = [];
	let cursor = 0;
	for (let i = 0; i < widths.length; i++) {
		const width = widths[i] * 1.5;
		segments.push({ x: cursor, width, opacity: i % 3 === 0 ? 0.9 : 0.5 });
		cursor += width + 1.5;
	}
	return segments;
})();

const LAST_BARCODE_SEGMENT = BARCODE_SEGMENTS[BARCODE_SEGMENTS.length - 1];
const BARCODE_VIEWBOX_WIDTH = (LAST_BARCODE_SEGMENT?.x ?? 0) + (LAST_BARCODE_SEGMENT?.width ?? 0);

function BadgeBarcode() {
	return (
		<svg
			viewBox={`0 0 ${BARCODE_VIEWBOX_WIDTH} 20`}
			className="h-5 w-auto shrink-0 fill-current text-basalt-primary-foreground"
			aria-hidden="true"
		>
			{BARCODE_SEGMENTS.map((bar) => (
				<rect
					key={bar.x}
					x={bar.x}
					y={0}
					width={bar.width}
					height={20}
					rx={0.5}
					opacity={bar.opacity}
				/>
			))}
		</svg>
	);
}

function formatDefaultBadgeId(): string {
	const iso = new Date().toISOString();
	return `ID ${iso.slice(0, 4)}-${iso.slice(5, 7)}${iso.slice(8, 10)}`;
}

const STATUS_DOT_CLASS: Record<LoginBadgeStatusTone, string> = {
	success: "bg-basalt-success",
	warning: "bg-basalt-warning",
	danger: "bg-basalt-danger",
	neutral: "bg-basalt-muted-foreground",
};

const DEFAULT_PROVIDER_LABELS: Record<LoginProviderKind, string> = {
	microsoft: "Sign in with Microsoft",
	google: "Sign in with Google",
	github: "Sign in with GitHub",
	cloudflare: "Sign in with Cloudflare",
	passkey: "Sign in with Passkey",
	sso: "Sign in with SSO",
};

function ProviderMark({ provider }: { provider: LoginProviderKind }) {
	switch (provider) {
		case "microsoft":
			return (
				<svg viewBox="0 0 21 21" className="size-basalt-icon-lg shrink-0" aria-hidden="true">
					<rect x="1" y="1" width="9" height="9" fill="#F25022" />
					<rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
					<rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
					<rect x="11" y="11" width="9" height="9" fill="#FFB900" />
				</svg>
			);
		case "google":
			return (
				<svg viewBox="0 0 24 24" className="size-basalt-icon-lg shrink-0" aria-hidden="true">
					<path
						d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
						fill="#4285F4"
					/>
					<path
						d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
						fill="#34A853"
					/>
					<path
						d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
						fill="#FBBC05"
					/>
					<path
						d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
						fill="#EA4335"
					/>
				</svg>
			);
		case "github":
			return (
				<svg
					viewBox="0 0 24 24"
					className="size-basalt-icon-lg shrink-0 fill-current"
					aria-hidden="true"
				>
					<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
				</svg>
			);
		case "cloudflare":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-basalt-icon-lg shrink-0"
					aria-hidden="true"
				>
					<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
					<path d="m9 12 2 2 4-4" />
				</svg>
			);
		case "passkey":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-basalt-icon-lg shrink-0"
					aria-hidden="true"
				>
					<circle cx="7.5" cy="15.5" r="5.5" />
					<path d="m21 2-9.6 9.6" />
					<path d="m15.5 7.5 3 3L22 7l-3-3" />
				</svg>
			);
		case "sso":
			return (
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="size-basalt-icon-lg shrink-0"
					aria-hidden="true"
				>
					<rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
					<path d="M7 11V7a5 5 0 0 1 10 0v4" />
				</svg>
			);
	}
}

export interface LoginScreenProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
	/**
	 * Top-right utility actions rendered outside the badge (for example ProjectLinks and ThemeToggle).
	 */
	actions?: ReactNode;
	/**
	 * Optional quiet caption or site footer rendered below the centered badge.
	 */
	footer?: ReactNode;
	/**
	 * Render a subtle theme-aware ambient radial glow behind the centered badge.
	 * @default true
	 */
	ambientGlow?: boolean;
	/**
	 * Centered login content, typically a LoginBadge.
	 */
	children: ReactNode;
}

export const LoginScreen = forwardRef<HTMLElement, LoginScreenProps>(
	({ actions, footer, ambientGlow = true, children, className, ...props }, ref) => {
		return (
			<main
				ref={ref}
				data-slot="login-screen"
				className={cn(
					"basalt-ui relative flex min-h-dvh flex-col overflow-hidden bg-basalt-background",
					className,
				)}
				{...props}
			>
				{ambientGlow ? (
					<div
						className="basalt-login-glow pointer-events-none absolute inset-0"
						aria-hidden="true"
					/>
				) : null}
				{actions ? (
					<div
						data-slot="login-screen-actions"
						className="absolute top-basalt-layout end-basalt-layout z-10 flex items-center gap-basalt-space-sm"
					>
						{actions}
					</div>
				) : null}
				<div className="relative flex flex-1 flex-col items-center justify-center px-basalt-layout py-basalt-layout-xl">
					<div className="flex max-w-full flex-col items-center">
						{children}
						{footer ? (
							<div
								data-slot="login-screen-footer"
								className="mt-basalt-layout text-center text-basalt-xs text-basalt-muted-foreground"
							>
								{footer}
							</div>
						) : null}
					</div>
				</div>
			</main>
		);
	},
);
LoginScreen.displayName = "LoginScreen";

export interface LoginBadgeProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	"title" | "children"
> {
	/**
	 * Product or workspace name shown in the primary header strip.
	 */
	brandName: string;
	/**
	 * Optional compact brand emblem rendered beside brandName in the header strip.
	 */
	brandLogo?: ReactNode;
	/**
	 * Short uppercase role tag on the trailing side of the header strip (e.g. "ADMIN" or "VISITOR").
	 * @default "VISITOR"
	 */
	roleLabel?: string;
	/**
	 * Monospace identifier displayed below the brand row. Defaults to UTC "ID YYYY-MMDD". Pass an
	 * explicit string (or empty string to hide) when deterministic SSR output is required.
	 */
	badgeId?: string;
	/**
	 * Render the decorative barcode beside badgeId in the header strip.
	 * @default true
	 */
	showBarcode?: boolean;
	/**
	 * Optional 80px circular brand mark or artwork rendered at the top of the card body.
	 * Omit to render a clean circular brand-initial monogram tinted with the site accent;
	 * pass null to hide the emblem (for example on tall forms).
	 */
	mark?: ReactNode;
	/**
	 * Primary heading inside the badge body.
	 */
	title: string;
	/**
	 * Concise supporting description rendered below title.
	 */
	subtitle?: ReactNode;
	/**
	 * Authentication error message rendered inside a danger Banner above the action divider.
	 */
	error?: ReactNode;
	/**
	 * Sign-in actions or form controls rendered below the divider.
	 */
	children: ReactNode;
	/**
	 * Optional concise provider or environment status displayed in the bottom strip.
	 * Omit to hide the bottom strip completely.
	 */
	status?: ReactNode;
	/**
	 * Semantic tone of the status indicator dot when status is provided.
	 * @default "success"
	 */
	statusTone?: LoginBadgeStatusTone;
	/**
	 * Animate the status indicator dot gently (respects prefers-reduced-motion).
	 * @default true when statusTone is not "neutral"
	 */
	statusPulse?: boolean;
}

export const LoginBadge = forwardRef<HTMLDivElement, LoginBadgeProps>(
	(
		{
			brandName,
			brandLogo,
			roleLabel = "VISITOR",
			badgeId,
			showBarcode = true,
			mark,
			title,
			subtitle,
			error,
			children,
			status,
			statusTone = "success",
			statusPulse,
			className,
			...props
		},
		ref,
	) => {
		const resolvedBadgeId = badgeId === undefined ? formatDefaultBadgeId() : badgeId;
		const showMetaRow = Boolean(resolvedBadgeId) || showBarcode;
		const shouldPulse = statusPulse ?? statusTone !== "neutral";
		const hasStatus = status !== undefined && status !== null && status !== false && status !== "";
		const hasMark = mark !== undefined && mark !== null && mark !== false;
		const showMonogram = mark === undefined;
		const hasEmblem = hasMark || showMonogram;

		return (
			<div
				ref={ref}
				data-basalt-surface-root=""
				data-slot="login-badge"
				className={cn(
					"basalt-login-badge relative flex flex-col overflow-hidden bg-basalt-card ring-1 ring-basalt-border/80 animate-basalt-tab-in motion-reduce:animate-none",
					className,
				)}
				{...props}
			>
				<div
					data-slot="login-badge-header"
					className="shrink-0 bg-basalt-primary px-basalt-card py-basalt-card-sm text-basalt-primary-foreground"
				>
					<div className="flex items-center justify-between gap-basalt-space-lg">
						<div
							className="basalt-login-badge-slot h-2.5 w-9 shrink-0 rounded-basalt-full bg-basalt-background"
							aria-hidden="true"
						/>
						<div className="flex min-w-0 items-center gap-basalt-space-md">
							{brandLogo ? <span className="shrink-0">{brandLogo}</span> : null}
							<span className="truncate text-basalt-md font-semibold text-basalt-primary-foreground">
								{brandName}
							</span>
						</div>
						{roleLabel ? (
							<span className="shrink-0 whitespace-nowrap text-basalt-xs font-medium uppercase tracking-widest text-basalt-primary-foreground">
								{roleLabel}
							</span>
						) : (
							<span className="w-9 shrink-0" aria-hidden="true" />
						)}
					</div>
					{showMetaRow ? (
						<div className="mt-basalt-card-sm flex items-center justify-between gap-basalt-space-lg">
							<span className="min-w-0 truncate whitespace-nowrap font-mono text-basalt-xs font-normal tracking-wider text-basalt-primary-foreground">
								{resolvedBadgeId}
							</span>
							{showBarcode ? <BadgeBarcode /> : null}
						</div>
					) : null}
				</div>

				<div
					data-slot="login-badge-body"
					className="basalt-login-badge-stage flex flex-1 flex-col items-center px-basalt-card py-basalt-card-lg"
				>
					<div className="flex w-full flex-1 flex-col items-center justify-center">
						{hasMark ? (
							<div
								data-slot="login-badge-mark"
								className="basalt-login-badge-emblem flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-basalt-full bg-basalt-card"
							>
								{mark}
							</div>
						) : showMonogram ? (
							<div
								data-slot="login-badge-emblem"
								aria-hidden="true"
								className="basalt-login-badge-emblem flex size-20 shrink-0 items-center justify-center rounded-basalt-full bg-basalt-primary/10 text-basalt-3xl font-semibold tracking-tight text-basalt-primary uppercase"
							>
								{brandName.trim().charAt(0)}
							</div>
						) : null}

						<div
							className={cn(
								"flex w-full flex-col items-center gap-basalt-space-xs text-center",
								hasEmblem && "mt-basalt-card",
							)}
						>
							<h1 className="w-full truncate text-basalt-xl font-semibold tracking-tight text-basalt-foreground">
								{title}
							</h1>
							{subtitle ? (
								<p className="w-full truncate text-basalt-sm text-basalt-muted-foreground">
									{subtitle}
								</p>
							) : null}
						</div>

						{error ? (
							<Banner
								tone="danger"
								size="sm"
								role="alert"
								description={error}
								className="mt-basalt-card-sm w-full text-start"
							/>
						) : null}
					</div>

					<div
						data-slot="login-badge-actions"
						className="flex w-full shrink-0 flex-col gap-basalt-space-lg pt-basalt-card"
					>
						{children}
					</div>
				</div>

				{hasStatus ? (
					<div
						data-slot="login-badge-status"
						className="flex shrink-0 items-center justify-center gap-basalt-space-lg border-t border-basalt-border bg-basalt-secondary/50 px-basalt-card py-basalt-space-lg"
					>
						<span
							aria-hidden="true"
							className={cn(
								"size-2 shrink-0 rounded-basalt-full",
								STATUS_DOT_CLASS[statusTone],
								shouldPulse && "animate-basalt-pulse motion-reduce:animate-none",
							)}
						/>
						<p className="truncate whitespace-nowrap text-basalt-xs text-basalt-muted-foreground">
							{status}
						</p>
					</div>
				) : null}
			</div>
		);
	},
);
LoginBadge.displayName = "LoginBadge";

export type LoginProviderButtonProps = {
	/**
	 * Built-in identity provider glyph and default label.
	 */
	provider?: LoginProviderKind;
	/**
	 * Custom icon rendered at the start of the button; overrides the built-in provider mark.
	 */
	icon?: ReactNode;
	/**
	 * Quiet surface variant. Restricted to matte low-key options so sign-in actions never compete
	 * with the brand header strip.
	 * @default "outline"
	 */
	variant?: "outline" | "secondary";
	/**
	 * Display a loading spinner and block repeated activation.
	 * @default false
	 */
	loading?: boolean;
	/**
	 * Disable interaction.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Optional full-page navigation URL for redirect-based OAuth or Access endpoints.
	 */
	href?: string;
	/**
	 * Anchor target when href is set.
	 */
	target?: AnchorHTMLAttributes<HTMLAnchorElement>["target"];
	/**
	 * Anchor rel when href is set.
	 */
	rel?: AnchorHTMLAttributes<HTMLAnchorElement>["rel"];
	/**
	 * Button label; defaults to a standard provider label when provider is specified.
	 */
	children?: ReactNode;
	/**
	 * Additional classes merged onto the button.
	 */
	className?: string;
} & Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "className" | "disabled" | "href" | "target" | "rel"
>;

export const LoginProviderButton = forwardRef<HTMLButtonElement, LoginProviderButtonProps>(
	(
		{
			provider,
			icon,
			variant = "outline",
			loading = false,
			disabled = false,
			href,
			target,
			rel,
			type = "button",
			children,
			className,
			onClick,
			...props
		},
		ref,
	) => {
		const resolvedIcon = icon ?? (provider ? <ProviderMark provider={provider} /> : undefined);
		const resolvedLabel = children ?? (provider ? DEFAULT_PROVIDER_LABELS[provider] : "Sign in");

		if (href) {
			const blocked = disabled || loading;
			return (
				<Button
					variant={variant}
					size="lg"
					loading={loading}
					disabled={disabled}
					asChild
					className={cn("w-full whitespace-nowrap", className)}
				>
					<a
						href={blocked ? undefined : href}
						target={target}
						rel={rel}
						aria-disabled={blocked || undefined}
						tabIndex={blocked ? -1 : undefined}
						onClick={
							blocked
								? (event) => {
										event.preventDefault();
									}
								: undefined
						}
					>
						{resolvedIcon}
						<span className="truncate">{resolvedLabel}</span>
					</a>
				</Button>
			);
		}

		return (
			<Button
				ref={ref}
				type={type}
				variant={variant}
				size="lg"
				icon={resolvedIcon}
				loading={loading}
				disabled={disabled}
				className={cn("w-full whitespace-nowrap", className)}
				onClick={onClick}
				{...props}
			>
				<span className="truncate">{resolvedLabel}</span>
			</Button>
		);
	},
);
LoginProviderButton.displayName = "LoginProviderButton";
