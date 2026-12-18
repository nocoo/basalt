import { LoginBadge, LoginProviderButton } from "@nocoo/basalt/components/login-badge";
import { Shield, Terminal } from "@nocoo/basalt/icons";

export default function LoginBadgeProvidersExample() {
	return (
		<div className="flex flex-wrap items-start justify-center gap-basalt-layout-lg py-basalt-card">
			<LoginBadge
				brandName="Larky"
				brandLogo={<Shield className="size-basalt-icon-lg" aria-hidden="true" />}
				roleLabel="ADMIN"
				badgeId="ID 2026-1218"
				mark={
					<Shield className="size-basalt-icon-display text-basalt-primary" aria-hidden="true" />
				}
				title="Welcome to Larky"
				subtitle="Azure AI identity-translating gateway."
				hint="Authorized Microsoft Entra principals only."
				status="Microsoft Entra ID"
			>
				<LoginProviderButton provider="microsoft" />
			</LoginBadge>

			<LoginBadge
				brandName="Northstar"
				brandLogo={<Terminal className="size-basalt-icon-lg" aria-hidden="true" />}
				roleLabel="VISITOR"
				badgeId="ID 2026-1218"
				title="Sign in to Northstar"
				subtitle="Choose an identity provider."
				status="Zero Trust SSO"
			>
				<LoginProviderButton provider="google" />
				<LoginProviderButton provider="github" />
				<LoginProviderButton provider="sso" />
			</LoginBadge>
		</div>
	);
}
