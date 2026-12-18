import { LoginBadge, LoginProviderButton } from "@nocoo/basalt/components/login-badge";
import { Lock } from "@nocoo/basalt/icons";

export default function LoginBadgeStatesExample() {
	return (
		<div className="flex flex-wrap items-start justify-center gap-basalt-layout-lg py-basalt-card">
			<LoginBadge
				brandName="Raven"
				brandLogo={<Lock className="size-basalt-icon-lg" aria-hidden="true" />}
				roleLabel="ADMIN"
				badgeId="ID 2026-1218"
				title="Access denied"
				subtitle="Proxy console"
				error="Account not on allowlist."
				status="Google Workspace"
				statusTone="danger"
			>
				<LoginProviderButton provider="google" />
			</LoginBadge>

			<LoginBadge
				brandName="Larky"
				brandLogo={<Lock className="size-basalt-icon-lg" aria-hidden="true" />}
				roleLabel="ADMIN"
				badgeId="ID 2026-1218"
				title="Setup required"
				subtitle="AI identity gateway"
				status="Entra ID Not Configured"
				statusTone="warning"
			>
				<LoginProviderButton provider="microsoft" disabled />
			</LoginBadge>
		</div>
	);
}
