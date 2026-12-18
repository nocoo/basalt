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
					<img
						src="/logo-128.png"
						alt=""
						width={80}
						height={80}
						className="size-full object-contain p-basalt-card-sm"
					/>
				}
				title="Welcome to Larky"
				subtitle="AI identity gateway"
				status="Microsoft Entra ID"
			>
				<LoginProviderButton provider="microsoft" />
			</LoginBadge>

			<LoginBadge
				brandName="Northstar"
				brandLogo={<Terminal className="size-basalt-icon-lg" aria-hidden="true" />}
				roleLabel="VISITOR"
				badgeId="ID 2026-1218"
				title="Welcome back"
				subtitle="Workspace access"
				status="Zero Trust SSO"
			>
				<LoginProviderButton provider="google" />
				<LoginProviderButton provider="github" />
			</LoginBadge>
		</div>
	);
}
