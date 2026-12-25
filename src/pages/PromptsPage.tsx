import { Badge } from "@nocoo/basalt/components/badge";
import { Button, LinkButton } from "@nocoo/basalt/components/button";
import { Code, CodeBlock } from "@nocoo/basalt/components/code";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { SectionRule } from "@nocoo/basalt/components/section-rule";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@nocoo/basalt/components/table";
import { toast } from "@nocoo/basalt/components/toast";
import { Check, Copy, ExternalLink, Terminal } from "lucide-react";
import { useMemo } from "react";
import { ShowcasePage } from "@/components/ShowcasePage";
import { useClipboardFeedback } from "@/hooks/useClipboardFeedback";
import { renderAgentsMd } from "@/lib/site";
import {
	AGENT_PROMPTS,
	BARE_CONTROL_REPLACEMENTS,
	CSS_PRUNING_CHECKS,
	renderPromptsMd,
} from "@/models/agent-prompts";

interface CopyActionButtonProps {
	text: string;
	label: string;
	copiedLabel?: string;
	toastMessage: string;
	variant?: "default" | "outline" | "secondary" | "ghost";
	size?: "sm" | "md" | "lg";
	ariaLabel?: string;
}

function CopyActionButton({
	text,
	label,
	copiedLabel = "Copied",
	toastMessage,
	variant = "outline",
	size = "sm",
	ariaLabel,
}: CopyActionButtonProps) {
	const { copied, announcement, copy } = useClipboardFeedback({
		copiedAnnouncement: toastMessage,
		errorAnnouncement: "Failed to copy prompt to clipboard",
	});

	async function handleCopy() {
		const ok = await copy(text, toastMessage);
		if (ok) {
			toast.success(toastMessage);
		} else {
			toast.danger("Could not access clipboard. Select and copy the prompt manually.");
		}
	}

	return (
		<>
			<Button
				type="button"
				variant={variant}
				size={size}
				aria-label={ariaLabel}
				onClick={handleCopy}
			>
				{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
				<span>{copied ? copiedLabel : label}</span>
			</Button>
			<span role="status" aria-live="polite" className="sr-only">
				{announcement}
			</span>
		</>
	);
}

interface PromptBlockCardProps {
	id: string;
	title: string;
	badge: string;
	sourcePath: string;
	sourceHref: string;
	whenToUse: string;
	highlights: readonly string[];
	content: string;
	primaryAction?: boolean;
}

function PromptBlockCard({
	id,
	title,
	badge,
	sourcePath,
	sourceHref,
	whenToUse,
	highlights,
	content,
	primaryAction = false,
}: PromptBlockCardProps) {
	const lineCount = content.split("\n").length;

	return (
		<div id={id} className="scroll-mt-basalt-layout-lg space-y-basalt-layout">
			<LayerCard>
				<LayerCard.Header divided className="flex-wrap gap-basalt-space-lg">
					<div className="min-w-0 space-y-basalt-space-sm">
						<div className="flex flex-wrap items-center gap-basalt-space-lg">
							<LayerCard.Title>{title}</LayerCard.Title>
							<Badge variant="outline">{badge}</Badge>
							<span className="tabular-nums text-basalt-xs text-basalt-muted-foreground">
								{lineCount} lines
							</span>
						</div>
						<LayerCard.Description>{whenToUse}</LayerCard.Description>
					</div>
					<div className="flex shrink-0 flex-wrap items-center gap-basalt-space-lg">
						<LinkButton
							href={sourceHref}
							variant="ghost"
							size="sm"
							target="_blank"
							rel="noopener noreferrer"
						>
							<span>{sourcePath}</span>
							<ExternalLink aria-hidden="true" />
						</LinkButton>
						<CopyActionButton
							text={content}
							label="Copy prompt"
							toastMessage={`Copied ${title} prompt`}
							variant={primaryAction ? "default" : "outline"}
							ariaLabel={`Copy ${title} prompt`}
						/>
					</div>
				</LayerCard.Header>
				<LayerCard.Body className="space-y-basalt-card-sm">
					<ul className="grid grid-cols-1 gap-basalt-space-lg text-basalt-sm text-basalt-muted-foreground sm:grid-cols-2">
						{highlights.map((item) => (
							<li key={item} className="flex items-start gap-basalt-space-lg">
								<span
									className="mt-basalt-space-sm size-basalt-1_5 shrink-0 rounded-basalt-full bg-basalt-link"
									aria-hidden="true"
								/>
								<span>{item}</span>
							</li>
						))}
					</ul>
				</LayerCard.Body>
				<CodeBlock
					attached
					copyable={false}
					title={`${title} · synced with ${sourcePath}`}
					className="max-h-[26rem]"
				>
					{content}
				</CodeBlock>
			</LayerCard>
		</div>
	);
}

export default function PromptsPage() {
	const agentsMd = useMemo(() => renderAgentsMd(), []);
	const allPromptsMd = useMemo(() => renderPromptsMd(), []);

	const onboardPrompt = AGENT_PROMPTS[0];
	const upgradePrompt = AGENT_PROMPTS[1];

	const quickCards = useMemo(
		() => [
			{
				id: "prompt-onboard",
				title: onboardPrompt.title,
				badge: onboardPrompt.badge,
				summary: onboardPrompt.summary,
				sourcePath: "/prompts.md",
				content: onboardPrompt.prompt,
			},
			{
				id: "prompt-upgrade",
				title: upgradePrompt.title,
				badge: upgradePrompt.badge,
				summary: upgradePrompt.summary,
				sourcePath: "/prompts.md",
				content: upgradePrompt.prompt,
			},
			{
				id: "prompt-agents",
				title: "AGENTS.md Rules Snippet",
				badge: "Always-on rules",
				summary:
					"Drop-in <!-- basalt:start --> block with retrieval-over-memory rules, design invariants, and the live component & template index.",
				sourcePath: "/agents.md",
				content: agentsMd,
			},
		],
		[agentsMd, onboardPrompt, upgradePrompt],
	);

	return (
		<ShowcasePage
			title="Agent Prompts"
			description="Canonical copy-and-paste prompts for onboarding projects to @nocoo/basalt, upgrading with bare-control and CSS-override self-audits, and syncing AGENTS.md. Byte-identical to /prompts.md, /agents.md, and node_modules/@nocoo/basalt/ai/PROMPTS.md."
			actions={
				<>
					<CopyActionButton
						text={allPromptsMd}
						label="Copy prompts.md"
						toastMessage="Copied all prompts (prompts.md)"
						variant="default"
					/>
					<LinkButton
						href="/prompts.md"
						variant="outline"
						size="sm"
						target="_blank"
						rel="noopener noreferrer"
					>
						<span>Raw /prompts.md</span>
						<ExternalLink aria-hidden="true" />
					</LinkButton>
				</>
			}
		>
			<SectionRule
				title="Quick copy"
				hint="Each prompt is generated from one canonical source and mirrored into the npm package at ai/PROMPTS.md."
			>
				<div className="grid grid-cols-1 gap-basalt-layout @[52rem]/island:grid-cols-3">
					{quickCards.map((card) => (
						<LayerCard key={card.id} className="flex flex-col justify-between gap-basalt-card">
							<div className="space-y-basalt-space-lg">
								<div className="flex items-center justify-between gap-basalt-space-lg">
									<h2 className="text-basalt-lg font-semibold text-basalt-foreground">
										{card.title}
									</h2>
									<Badge variant="outline">{card.badge}</Badge>
								</div>
								<p className="text-basalt-sm text-pretty text-basalt-muted-foreground">
									{card.summary}
								</p>
							</div>
							<div className="flex flex-wrap items-center justify-between gap-basalt-space-lg border-t border-basalt-border pt-basalt-card-sm">
								<a
									href={`#${card.id}`}
									className="basalt-focus rounded-basalt-xs text-basalt-sm font-medium text-basalt-link no-underline hover:underline"
								>
									Inspect prompt
								</a>
								<CopyActionButton
									text={card.content}
									label="Copy"
									toastMessage={`Copied ${card.title}`}
									ariaLabel={`Quick copy ${card.title}`}
								/>
							</div>
						</LayerCard>
					))}
				</div>
			</SectionRule>

			<SectionRule
				title="Onboard a project"
				hint="Use when adding @nocoo/basalt to a new or existing React 19 codebase."
			>
				<PromptBlockCard
					id="prompt-onboard"
					title={onboardPrompt.title}
					badge={onboardPrompt.badge}
					sourcePath="/prompts.md"
					sourceHref="/prompts.md"
					whenToUse={onboardPrompt.whenToUse}
					highlights={onboardPrompt.highlights}
					content={onboardPrompt.prompt}
					primaryAction
				/>
			</SectionRule>

			<SectionRule
				title="Upgrade & self-audit"
				hint="Upgrades @nocoo/basalt, catches hand-rolled controls like bare <select>, and strips redundant CSS overrides and classes."
			>
				<div className="space-y-basalt-layout">
					<PromptBlockCard
						id="prompt-upgrade"
						title={upgradePrompt.title}
						badge={upgradePrompt.badge}
						sourcePath="/prompts.md"
						sourceHref="/prompts.md"
						whenToUse={upgradePrompt.whenToUse}
						highlights={upgradePrompt.highlights}
						content={upgradePrompt.prompt}
						primaryAction
					/>

					<LayerCard>
						<LayerCard.Header divided>
							<div className="space-y-basalt-space-sm">
								<LayerCard.Title>Self-audit commands (embedded in Upgrade prompt)</LayerCard.Title>
								<LayerCard.Description>
									Run these read-only ripgrep checks in a consumer repository to locate bare HTML
									controls, raw Tailwind palettes, redundant class overrides, and private CSS hacks.
								</LayerCard.Description>
							</div>
						</LayerCard.Header>
						<LayerCard.Body className="space-y-basalt-card-sm">
							{CSS_PRUNING_CHECKS.map((check) => (
								<div
									key={check.id}
									className="space-y-basalt-space-lg rounded-basalt-md border border-basalt-border/70 bg-basalt-well p-basalt-card-sm"
								>
									<div className="flex flex-wrap items-center justify-between gap-basalt-space-lg">
										<div className="flex min-w-0 items-center gap-basalt-space-lg">
											<Terminal
												className="size-basalt-icon shrink-0 text-basalt-muted-foreground"
												aria-hidden="true"
											/>
											<span className="text-basalt-base font-medium text-basalt-foreground">
												{check.title}
											</span>
										</div>
										<CopyActionButton
											text={check.command}
											label="Copy command"
											toastMessage={`Copied ${check.title} scan command`}
											ariaLabel={`Copy command for ${check.title}`}
										/>
									</div>
									<pre className="overflow-x-auto rounded-basalt-sm border border-basalt-border/60 bg-basalt-background px-basalt-card-sm py-basalt-space-lg font-basalt-mono text-basalt-sm text-basalt-foreground">
										<code>{check.command}</code>
									</pre>
									<p className="text-basalt-sm text-basalt-muted-foreground">{check.action}</p>
								</div>
							))}
						</LayerCard.Body>
					</LayerCard>

					<LayerCard>
						<LayerCard.Header divided>
							<div className="space-y-basalt-space-sm">
								<LayerCard.Title>
									Bare HTML &amp; hand-rolled control replacement map
								</LayerCard.Title>
								<LayerCard.Description>
									Synced with Phase 3 of the Upgrade &amp; Self-Audit prompt. Replace custom or
									native primitives with the canonical @nocoo/basalt component.
								</LayerCard.Description>
							</div>
						</LayerCard.Header>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="ps-basalt-table-edge">Bare / custom pattern</TableHead>
									<TableHead>Basalt replacement</TableHead>
									<TableHead>Canonical subpath</TableHead>
									<TableHead className="pe-basalt-table-edge">Guidance</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{BARE_CONTROL_REPLACEMENTS.map((row) => (
									<TableRow key={row.rawPattern}>
										<TableCell className="ps-basalt-table-edge font-medium text-basalt-foreground">
											{row.rawPattern}
										</TableCell>
										<TableCell>{row.basaltComponent}</TableCell>
										<TableCell>
											<Code>{row.importPath}</Code>
										</TableCell>
										<TableCell className="pe-basalt-table-edge text-basalt-muted-foreground">
											{row.notes}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</LayerCard>
				</div>
			</SectionRule>

			<SectionRule
				title="Persistent repository rules"
				hint="Synced verbatim with /agents.md for drop-in use in AGENTS.md or CLAUDE.md."
			>
				<PromptBlockCard
					id="prompt-agents"
					title="AGENTS.md Rules Snippet"
					badge="Always-on rules"
					sourcePath="/agents.md"
					sourceHref="/agents.md"
					whenToUse="Paste inside your downstream repository's AGENTS.md or CLAUDE.md so every coding session retrieves exact Basalt props and templates."
					highlights={[
						"Delimited with <!-- basalt:start --> / <!-- basalt:end --> for clean updates",
						"Lists every published component slug, import subpath, and .md URL",
						"Lists all 7 full-page application templates",
						"Byte-identical to https://basaltui.com/agents.md",
					]}
					content={agentsMd}
				/>
			</SectionRule>
		</ShowcasePage>
	);
}
