"use client";

import { Button } from "@nocoo/basalt/components/button";
import { Input } from "@nocoo/basalt/components/input";
import { Label } from "@nocoo/basalt/components/label";
import { LoginBadge, LoginProviderButton, LoginScreen } from "@nocoo/basalt/components/login-badge";
import { Switch } from "@nocoo/basalt/components/switch";
import { Mountain } from "@nocoo/basalt/icons";
import { useState } from "react";

export const VISITOR_LOGIN_CONFIG = {
	brandName: "Northstar",
	title: "Welcome back",
	subtitle: "Sign in to your workspace.",
	footerNote: "Demo only · no information leaves this page",
} as const;

export default function VisitorLoginTemplate() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [twoFactor, setTwoFactor] = useState(false);
	const [code, setCode] = useState("");
	const [feedback, setFeedback] = useState<{ tone: "error" | "success"; text: string } | null>(
		null,
	);

	return (
		<LoginScreen>
			<LoginBadge
				brandName={VISITOR_LOGIN_CONFIG.brandName}
				brandLogo={<Mountain id="login-brand" className="size-basalt-icon-lg" aria-hidden="true" />}
				roleLabel="VISITOR"
				badgeId="ID 2026-1218"
				title={VISITOR_LOGIN_CONFIG.title}
				subtitle={VISITOR_LOGIN_CONFIG.subtitle}
				error={feedback?.tone === "error" ? feedback.text : undefined}
				status={<span id="login-footer">{VISITOR_LOGIN_CONFIG.footerNote}</span>}
				statusTone="neutral"
			>
				<div className="space-y-basalt-space-lg">
					<LoginProviderButton
						provider="microsoft"
						onClick={() =>
							setFeedback({
								tone: "success",
								text: "Microsoft Entra demo flow ready. No credentials were sent.",
							})
						}
					/>
					<LoginProviderButton
						provider="google"
						onClick={() =>
							setFeedback({
								tone: "success",
								text: "Google SSO demo flow ready. No credentials were sent.",
							})
						}
					/>
				</div>
				<form
					id="login-form"
					className="space-y-basalt-card-sm"
					onSubmit={(event) => {
						event.preventDefault();
						setFeedback(
							twoFactor && code !== "123456"
								? { tone: "error", text: "Enter the demo verification code 123456." }
								: { tone: "success", text: "Demo verified. No credentials were sent." },
						);
					}}
				>
					<div className="space-y-basalt-space-md">
						<Label htmlFor="visitor-email">Email</Label>
						<Input
							id="visitor-email"
							name="username"
							type="email"
							required
							autoComplete="username"
							autoCorrect="off"
							autoCapitalize="none"
							spellCheck={false}
							value={email}
							onChange={(event) => setEmail(event.target.value)}
						/>
					</div>
					<div className="space-y-basalt-space-md">
						<Label htmlFor="visitor-password">Password</Label>
						<Input
							id="visitor-password"
							name="password"
							type="password"
							required
							autoComplete="current-password"
							value={password}
							onChange={(event) => setPassword(event.target.value)}
						/>
					</div>
					<div className="flex items-center justify-between gap-basalt-space-lg">
						<Label htmlFor="visitor-two-factor">Use verification code</Label>
						<Switch id="visitor-two-factor" checked={twoFactor} onCheckedChange={setTwoFactor} />
					</div>
					{twoFactor && (
						<div className="space-y-basalt-space-md">
							<Label htmlFor="visitor-code">Verification code</Label>
							<Input
								id="visitor-code"
								name="code"
								inputMode="numeric"
								autoComplete="one-time-code"
								aria-invalid={feedback?.tone === "error" || undefined}
								value={code}
								onChange={(event) => setCode(event.target.value)}
							/>
						</div>
					)}
					<Button type="submit" variant="secondary" className="w-full">
						Sign in
					</Button>
					{feedback?.tone === "success" ? (
						<p role="status" className="text-basalt-sm text-basalt-muted-foreground">
							{feedback.text}
						</p>
					) : null}
				</form>
			</LoginBadge>
		</LoginScreen>
	);
}
