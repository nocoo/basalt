import { Badge } from "@nocoo/basalt/components/badge";
import { Button, LinkButton } from "@nocoo/basalt/components/button";
import { Code, CodeBlock } from "@nocoo/basalt/components/code";
import { Input } from "@nocoo/basalt/components/input";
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
import { Textarea } from "@nocoo/basalt/components/textarea";
import { toast } from "@nocoo/basalt/components/toast";
import { Check, Copy, ExternalLink, Terminal, X } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { ShowcasePage } from "@/components/ShowcasePage";
import { useClipboardFeedback } from "@/hooks/useClipboardFeedback";
import { renderAgentsMd } from "@/lib/site";
import {
	AGENT_PROMPTS,
	AGENT_TRIAGE_RULES,
	BARE_CONTROL_REPLACEMENTS,
	type ComponentImportTarget,
	CSS_PRUNING_CHECKS,
	DESIGN_CONTRACT_ZONES,
	type DesignContractZone,
	type DesignContractZoneId,
	renderPromptsMd,
	UNIVERSAL_ROUTER_PROMPT,
} from "@/models/agent-prompts";

interface ManualCopyPayload {
	title: string;
	text: string;
}

interface CopyActionButtonProps {
	text: string;
	label: string;
	copiedLabel?: string;
	context?: string;
	toastMessage: string;
	variant?: "default" | "outline" | "secondary" | "ghost";
	size?: "sm" | "md" | "lg";
	onCopyError?: (payload: ManualCopyPayload) => void;
}

function CopyActionButton({
	text,
	label,
	copiedLabel = "Copied",
	context,
	toastMessage,
	variant = "outline",
	size = "sm",
	onCopyError,
}: CopyActionButtonProps) {
	const { copied, announcement, copy } = useClipboardFeedback({
		copiedAnnouncement: toastMessage,
		errorAnnouncement: "Failed to copy prompt to clipboard. Select and copy manually below.",
	});

	async function handleCopy() {
		const ok = await copy(text, toastMessage);
		if (ok) {
			toast.success(toastMessage);
		} else {
			onCopyError?.({ title: context ? `${label} — ${context}` : label, text });
			toast.danger("Could not access clipboard. Select and copy the text manually.");
		}
	}

	const activeLabel = copied ? copiedLabel : label;
	const ariaLabel = context ? `${activeLabel} — ${context}` : undefined;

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
				<span>{activeLabel}</span>
			</Button>
			<span role="status" aria-live="polite" className="sr-only">
				{announcement}
			</span>
		</>
	);
}

function ManualCopyFallback({
	payload,
	onDismiss,
}: {
	payload: ManualCopyPayload;
	onDismiss: () => void;
}) {
	return (
		<LayerCard.Well
			role="region"
			aria-label={`Manual copy fallback — ${payload.title}`}
			className="space-y-basalt-space-lg border-t border-basalt-border"
		>
			<div className="flex flex-wrap items-center justify-between gap-basalt-space-lg">
				<span className="text-basalt-xs font-medium text-basalt-foreground">
					Clipboard blocked — select all and copy manually ({payload.title})
				</span>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					aria-label={`Dismiss — ${payload.title} manual copy`}
					onClick={onDismiss}
				>
					<X aria-hidden="true" />
					<span>Dismiss</span>
				</Button>
			</div>
			<Textarea
				readOnly
				rows={6}
				value={payload.text}
				aria-label={`Selectable text — ${payload.title}`}
				className="w-full font-basalt-mono text-basalt-xs"
				onFocus={(event) => event.currentTarget.select()}
			/>
		</LayerCard.Well>
	);
}

function InlineCodeText({ text }: { text: string }) {
	const parts = text.split(/(`[^`]+`)/g);
	return (
		<>
			{parts.map((part, index) => {
				if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
					return <Code key={`${index}-${part}`}>{part.slice(1, -1)}</Code>;
				}
				return <Fragment key={`${index}-${part}`}>{part}</Fragment>;
			})}
		</>
	);
}

function groupImportTargets(
	targets: readonly ComponentImportTarget[],
): readonly { importPath: string; symbols: readonly string[] }[] {
	const grouped = new Map<string, string[]>();
	for (const target of targets) {
		const list = grouped.get(target.importPath) ?? [];
		list.push(target.symbol);
		grouped.set(target.importPath, list);
	}
	return [...grouped.entries()].map(([importPath, symbols]) => ({ importPath, symbols }));
}

function ZoneVisualComparison({ id, mode }: { id: DesignContractZoneId; mode: "good" | "bad" }) {
	if (id === "corners") {
		if (mode === "good") {
			return (
				<LayerCard padding="sm">
					<div className="flex items-center justify-between gap-basalt-space-lg">
						<span className="text-basalt-xs text-basalt-muted-foreground">
							Outer 12px · Inset 12px → Inner 6px
						</span>
						<span className="rounded-basalt-sm border border-basalt-border bg-basalt-control px-basalt-space-lg py-basalt-space-sm text-basalt-xs font-medium text-basalt-foreground">
							Concentric
						</span>
					</div>
				</LayerCard>
			);
		}
		return (
			<div className="space-y-basalt-space-sm rounded-basalt-xl border border-dashed border-basalt-danger bg-basalt-background p-basalt-card-sm">
				<div className="flex items-center justify-between gap-basalt-space-lg">
					<span className="text-basalt-xs text-basalt-danger">
						Schematic · Outer 16px + inset 12px + inner 16px (pinched; concentric is 4px)
					</span>
					<span className="rounded-basalt-xl border border-basalt-danger bg-basalt-danger-tint px-basalt-space-lg py-basalt-space-sm text-basalt-xs font-medium text-basalt-danger">
						Mismatched
					</span>
				</div>
			</div>
		);
	}

	if (id === "spacing") {
		if (mode === "good") {
			return (
				<LayerCard padding="sm" className="space-y-basalt-layout">
					<div className="space-y-basalt-space-sm">
						<div className="text-basalt-sm font-medium text-basalt-foreground">
							Group A (4px title ↔ copy)
						</div>
						<div className="text-basalt-xs text-basalt-muted-foreground">
							Tight within-group · 16px between groups
						</div>
					</div>
					<div className="rounded-basalt-sm bg-basalt-well p-basalt-card-sm text-basalt-xs text-basalt-muted-foreground">
						Single-layer boundary (no double padding)
					</div>
				</LayerCard>
			);
		}
		return (
			<div className="rounded-basalt-md border border-dashed border-basalt-danger bg-basalt-background p-basalt-card">
				<div className="space-y-basalt-layout rounded-basalt-sm border border-dashed border-basalt-danger/70 bg-basalt-danger-tint p-basalt-card">
					<div className="text-basalt-xs font-medium text-basalt-danger">
						Schematic · Double padding (16 + 16 = 32px)
					</div>
					<div className="mt-basalt-layout text-basalt-xs text-basalt-danger">
						Flat 16px cadence + stacked margin (+16px)
					</div>
				</div>
			</div>
		);
	}

	if (id === "cards") {
		if (mode === "good") {
			return (
				<LayerCard>
					<LayerCard.Header>Summary</LayerCard.Header>
					<LayerCard.Well>
						<p className="text-basalt-xs text-basalt-muted-foreground">
							Inward ring-inset perimeter + recessed LayerCard.Well (0px clipping)
						</p>
					</LayerCard.Well>
				</LayerCard>
			);
		}
		return (
			<div className="overflow-hidden border-s-2 border-basalt-danger bg-basalt-background p-0">
				<div className="-ms-basalt-space-sm rounded-basalt-card border border-dashed border-basalt-danger bg-basalt-well p-basalt-card-sm shadow-basalt-card">
					<p className="text-basalt-xs font-medium text-basalt-danger">
						Schematic · Left border &amp; shadow clipped by overflow-hidden p-0
					</p>
					<p className="mt-basalt-space-sm text-basalt-xs text-basalt-muted-foreground">
						+ redundant border / shadow-md / bg-white overrides
					</p>
				</div>
			</div>
		);
	}

	if (id === "surfaces") {
		if (mode === "good") {
			return (
				<LayerCard padding="sm" className="space-y-basalt-space-sm">
					<div className="text-basalt-sm font-medium text-basalt-danger">
						text-basalt-danger · 5.18–7.01:1 (AA Pass)
					</div>
					<div className="flex items-center gap-basalt-space-lg">
						<span className="rounded-basalt-sm bg-basalt-danger-solid px-basalt-space-lg py-basalt-space-sm text-basalt-xs font-medium text-basalt-danger-solid-foreground">
							Solid action only
						</span>
						<span className="text-basalt-xs text-basalt-muted-foreground">Matte L2 surface</span>
					</div>
				</LayerCard>
			);
		}
		return (
			<div className="space-y-basalt-space-sm rounded-basalt-md border border-dashed border-basalt-danger bg-basalt-background p-basalt-card-sm">
				<div className="flex flex-wrap items-center gap-basalt-space-lg">
					<span
						className="dark inline-flex items-center gap-basalt-space-sm rounded-basalt-sm border border-basalt-border bg-basalt-card px-basalt-space-lg py-basalt-space-sm text-basalt-xs text-basalt-muted-foreground"
						aria-label="Dark L2 card swatch with solid fill chip"
					>
						<span
							className="size-basalt-2_5 rounded-basalt-xs bg-basalt-danger-solid"
							aria-hidden="true"
						/>
						<span>Dark --basalt-card + solid ink = 3.65:1</span>
					</span>
					<span className="text-basalt-xs font-medium text-basalt-danger">
						Schematic · AA fail (use text-basalt-danger)
					</span>
				</div>
				<div className="text-basalt-xs text-basalt-danger">
					Also avoid raw bg-slate-100, bg-white, text-lime-500, and backdrop-blur glass
				</div>
			</div>
		);
	}

	if (mode === "good") {
		return (
			<LayerCard padding="sm" className="flex flex-wrap items-center gap-basalt-space-lg">
				<Input
					aria-label="Clean Basalt input example"
					readOnly
					value="Clean Basalt Input"
					className="min-w-0 flex-1"
				/>
				<Button
					type="button"
					size="sm"
					onClick={() => toast.info("Example preview — official Basalt Button")}
				>
					Save
				</Button>
			</LayerCard>
		);
	}
	return (
		<div className="flex flex-wrap items-center gap-basalt-space-lg rounded-basalt-md border border-dashed border-basalt-danger bg-basalt-background p-basalt-card-sm">
			<span className="flex-1 rounded-basalt-sm border border-dashed border-basalt-danger bg-basalt-danger-tint px-basalt-space-lg py-basalt-space-sm font-basalt-mono text-basalt-xs text-basalt-danger">
				{"Schematic · <select className='h-10 border-gray-300 ...'>"}
			</span>
			<span className="rounded-basalt-sm border border-basalt-danger bg-basalt-danger-tint px-basalt-space-lg py-basalt-space-sm font-basalt-mono text-basalt-xs text-basalt-danger">
				{"<button>"}
			</span>
		</div>
	);
}

function DesignZoneCard({ zone }: { zone: DesignContractZone }) {
	const [manualCopy, setManualCopy] = useState<ManualCopyPayload | null>(null);

	return (
		<LayerCard id={`zone-${zone.id}`} className="scroll-mt-basalt-layout-lg">
			<LayerCard.Header divided className="flex-wrap gap-basalt-space-lg">
				<div className="min-w-0 space-y-basalt-space-sm">
					<div className="flex flex-wrap items-center gap-basalt-space-lg">
						<LayerCard.Title>{zone.title}</LayerCard.Title>
						<Badge variant="outline">{zone.badge}</Badge>
					</div>
					<LayerCard.Description>
						<InlineCodeText text={zone.ruleSummary} />
					</LayerCard.Description>
				</div>
				<div className="flex shrink-0 flex-wrap items-center gap-basalt-space-lg">
					<CopyActionButton
						text={zone.auditScript}
						label="Copy rg scan"
						context={zone.title}
						toastMessage={`Copied ${zone.title} rg scan`}
						variant="ghost"
						onCopyError={setManualCopy}
					/>
					<CopyActionButton
						text={zone.fixPrompt}
						label="Copy fix prompt"
						context={zone.title}
						toastMessage={`Copied ${zone.title} fix prompt`}
						onCopyError={setManualCopy}
					/>
				</div>
			</LayerCard.Header>
			{manualCopy && (
				<ManualCopyFallback payload={manualCopy} onDismiss={() => setManualCopy(null)} />
			)}
			<LayerCard.Body className="grid grid-cols-1 gap-basalt-layout @[52rem]/island:grid-cols-2">
				<div className="flex flex-col gap-basalt-card-sm rounded-basalt-md border border-basalt-tag-success-border bg-basalt-success-tint p-basalt-card">
					<div className="flex items-center gap-basalt-space-lg">
						<span className="inline-flex items-center gap-basalt-space-sm rounded-basalt-sm bg-basalt-success-solid px-basalt-space-lg py-basalt-space-sm text-basalt-xs font-semibold tracking-wider text-basalt-success-solid-foreground uppercase">
							<Check className="size-basalt-icon-sm" aria-hidden="true" />
							<span>Do</span>
						</span>
						<span className="text-basalt-base font-medium text-basalt-foreground">
							{zone.good.headline}
						</span>
					</div>
					<ZoneVisualComparison id={zone.id} mode="good" />
					<ul className="space-y-basalt-space-sm text-basalt-sm text-basalt-foreground">
						{zone.good.points.map((point) => (
							<li key={point} className="flex items-start gap-basalt-space-lg">
								<Check
									className="mt-basalt-space-sm size-basalt-icon-sm shrink-0 text-basalt-success"
									aria-hidden="true"
								/>
								<span>
									<InlineCodeText text={point} />
								</span>
							</li>
						))}
					</ul>
					<pre className="mt-auto overflow-x-auto rounded-basalt-sm border border-basalt-tag-success-border bg-basalt-card px-basalt-card-sm py-basalt-space-lg font-basalt-mono text-basalt-xs text-basalt-foreground">
						<code>{zone.good.codeExample}</code>
					</pre>
				</div>

				<div className="flex flex-col gap-basalt-card-sm rounded-basalt-md border border-basalt-danger bg-basalt-danger-tint p-basalt-card">
					<div className="flex items-center gap-basalt-space-lg">
						<span className="inline-flex items-center gap-basalt-space-sm rounded-basalt-sm bg-basalt-danger-solid px-basalt-space-lg py-basalt-space-sm text-basalt-xs font-semibold tracking-wider text-basalt-danger-solid-foreground uppercase">
							<X className="size-basalt-icon-sm" aria-hidden="true" />
							<span>Don&apos;t</span>
						</span>
						<span className="text-basalt-base font-medium text-basalt-danger">
							{zone.bad.headline}
						</span>
					</div>
					<ZoneVisualComparison id={zone.id} mode="bad" />
					<ul className="space-y-basalt-space-sm text-basalt-sm text-basalt-foreground">
						{zone.bad.points.map((point) => (
							<li key={point} className="flex items-start gap-basalt-space-lg">
								<X
									className="mt-basalt-space-sm size-basalt-icon-sm shrink-0 text-basalt-danger"
									aria-hidden="true"
								/>
								<span>
									<InlineCodeText text={point} />
								</span>
							</li>
						))}
					</ul>
					<pre className="mt-auto overflow-x-auto rounded-basalt-sm border border-basalt-danger/60 bg-basalt-card px-basalt-card-sm py-basalt-space-lg font-basalt-mono text-basalt-xs text-basalt-danger">
						<code>{zone.bad.codeExample}</code>
					</pre>
				</div>
			</LayerCard.Body>
		</LayerCard>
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
	const [manualCopy, setManualCopy] = useState<ManualCopyPayload | null>(null);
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
							context={title}
							toastMessage={`Copied ${title} prompt`}
							variant={primaryAction ? "default" : "outline"}
							onCopyError={setManualCopy}
						/>
					</div>
				</LayerCard.Header>
				{manualCopy && (
					<ManualCopyFallback payload={manualCopy} onDismiss={() => setManualCopy(null)} />
				)}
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
	const [pageManualCopy, setPageManualCopy] = useState<ManualCopyPayload | null>(null);
	const agentsMd = useMemo(() => renderAgentsMd(), []);
	const allPromptsMd = useMemo(() => renderPromptsMd(), []);

	const onboardPrompt = AGENT_PROMPTS[0];
	const upgradePrompt = AGENT_PROMPTS[1];
	const cleanUsagePrompt = AGENT_PROMPTS[2];

	const quickCards = useMemo(
		() => [
			{
				id: "prompt-onboard",
				title: onboardPrompt.title,
				badge: onboardPrompt.badge,
				summary: onboardPrompt.summary,
				content: onboardPrompt.prompt,
			},
			{
				id: "prompt-upgrade",
				title: upgradePrompt.title,
				badge: upgradePrompt.badge,
				summary: upgradePrompt.summary,
				content: upgradePrompt.prompt,
			},
			{
				id: "prompt-clean-usage",
				title: cleanUsagePrompt.title,
				badge: cleanUsagePrompt.badge,
				summary: cleanUsagePrompt.summary,
				content: cleanUsagePrompt.prompt,
			},
			{
				id: "prompt-agents",
				title: "AGENTS.md Rules Snippet",
				badge: "Always-on rules",
				summary:
					"Drop-in `<!-- basalt:start -->` block synced with `/agents.md` containing retrieval-over-memory rules, design invariants, and the live component & template index.",
				content: agentsMd,
			},
		],
		[agentsMd, cleanUsagePrompt, onboardPrompt, upgradePrompt],
	);

	return (
		<ShowcasePage
			title="Agent Prompts"
			description="Copy one short prompt at the top and let your coding agent self-triage—or inspect the Do / Don't design zones and individual prompts below. Auto-triage and all three tracks are byte-identical to /prompts.md and node_modules/@nocoo/basalt/ai/PROMPTS.md; the AGENTS.md snippet mirrors /agents.md."
			actions={
				<>
					<CopyActionButton
						text={UNIVERSAL_ROUTER_PROMPT}
						label="Copy agent prompt"
						context="header"
						toastMessage="Copied universal agent prompt"
						variant="default"
						onCopyError={setPageManualCopy}
					/>
					<CopyActionButton
						text={allPromptsMd}
						label="Copy prompts.md"
						toastMessage="Copied all prompts (prompts.md)"
						variant="outline"
						onCopyError={setPageManualCopy}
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
			<LayerCard outlined>
				<LayerCard.Header divided className="flex-wrap gap-basalt-space-lg">
					<div className="min-w-0 space-y-basalt-space-sm">
						<div className="flex flex-wrap items-center gap-basalt-space-lg">
							<LayerCard.Title>One-click agent prompt</LayerCard.Title>
							<Badge variant="outline">Auto-triage</Badge>
						</div>
						<LayerCard.Description>
							Skip reading the page—paste this prompt into your coding agent. It reads local
							ai/PROMPTS.md (or fetches /prompts.md), detects your repository state, and runs only
							the matching track.
						</LayerCard.Description>
					</div>
					<CopyActionButton
						text={UNIVERSAL_ROUTER_PROMPT}
						label="Copy agent prompt"
						context="universal auto-triage"
						toastMessage="Copied universal agent prompt"
						variant="default"
						size="md"
						onCopyError={setPageManualCopy}
					/>
				</LayerCard.Header>
				{pageManualCopy && (
					<ManualCopyFallback payload={pageManualCopy} onDismiss={() => setPageManualCopy(null)} />
				)}
				<LayerCard.Body className="space-y-basalt-card-sm">
					<div className="grid grid-cols-1 gap-basalt-space-lg @[48rem]/island:grid-cols-3">
						{AGENT_TRIAGE_RULES.map((rule) => (
							<a
								key={rule.caseId}
								href={`#prompt-${rule.promptId}`}
								className="basalt-focus flex flex-col gap-basalt-space-sm rounded-basalt-md border border-basalt-border/70 bg-basalt-well p-basalt-card-sm no-underline transition-colors basalt-motion hover:bg-basalt-hover"
							>
								<div className="flex items-center justify-between gap-basalt-space-lg">
									<span className="text-basalt-xs font-semibold tracking-wider text-basalt-link uppercase">
										Case {rule.caseId}
									</span>
									<span className="text-basalt-xs font-medium text-basalt-foreground">
										{rule.targetSection}
									</span>
								</div>
								<span className="text-basalt-xs text-basalt-muted-foreground">
									<InlineCodeText text={rule.condition} />
								</span>
							</a>
						))}
					</div>
				</LayerCard.Body>
				<CodeBlock
					attached
					copyable={false}
					title="Universal router prompt · synced with /prompts.md"
				>
					{UNIVERSAL_ROUTER_PROMPT}
				</CodeBlock>
			</LayerCard>

			<SectionRule
				title="Quick copy by track"
				hint="Prefer to pick a specific track yourself? The three task tracks mirror /prompts.md and ai/PROMPTS.md; the AGENTS.md snippet mirrors /agents.md."
			>
				<div className="grid grid-cols-1 gap-basalt-layout @[48rem]/island:grid-cols-2">
					{quickCards.map((card) => (
						<LayerCard key={card.id} className="flex flex-col justify-between gap-basalt-card">
							<div className="space-y-basalt-space-lg">
								<div className="flex flex-wrap items-center justify-between gap-basalt-space-lg">
									<h2 className="text-basalt-lg font-semibold text-basalt-foreground">
										{card.title}
									</h2>
									<Badge variant="outline">{card.badge}</Badge>
								</div>
								<p className="text-basalt-sm text-pretty text-basalt-muted-foreground">
									<InlineCodeText text={card.summary} />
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
									context={card.title}
									toastMessage={`Copied ${card.title}`}
									onCopyError={setPageManualCopy}
								/>
							</div>
						</LayerCard>
					))}
				</div>
			</SectionRule>

			<SectionRule
				title="Do / Don't by design zone"
				hint="Red cards mark anti-patterns that break Basalt corners, 4px spacing, card anti-clipping, or contrast. Copy any zone's fix prompt or the combined zero-override prompt below."
			>
				<div className="space-y-basalt-layout">
					{DESIGN_CONTRACT_ZONES.map((zone) => (
						<DesignZoneCard key={zone.id} zone={zone} />
					))}
				</div>
			</SectionRule>

			<SectionRule
				title="Audit & strip overrides"
				hint="Paste this focused prompt to audit and clean up extra visual classes, corner/spacing overrides, and bare HTML controls without altering business logic."
			>
				<PromptBlockCard
					id="prompt-clean-usage"
					title={cleanUsagePrompt.title}
					badge={cleanUsagePrompt.badge}
					sourcePath="/prompts.md"
					sourceHref="/prompts.md"
					whenToUse={cleanUsagePrompt.whenToUse}
					highlights={cleanUsagePrompt.highlights}
					content={cleanUsagePrompt.prompt}
					primaryAction
				/>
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
				hint="Upgrades @nocoo/basalt when below target, catches hand-rolled controls like bare <select>, and strips redundant CSS overrides and classes."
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
									Run these read-only ripgrep scripts from the consuming app directory to locate
									bare HTML controls, raw Tailwind palettes, redundant class overrides, and private
									CSS hacks across all source roots.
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
											context={check.title}
											toastMessage={`Copied ${check.title} scan command`}
											onCopyError={setPageManualCopy}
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
									Synced with Phase 3 of the Upgrade &amp; Self-Audit prompt. Every symbol and
									subpath is validated against ai/registry.json.
								</LayerCard.Description>
							</div>
						</LayerCard.Header>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="ps-basalt-table-edge">Bare / custom pattern</TableHead>
									<TableHead>Basalt replacement &amp; exact subpath</TableHead>
									<TableHead className="pe-basalt-table-edge">Guidance</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{BARE_CONTROL_REPLACEMENTS.map((row) => (
									<TableRow key={row.rawPattern}>
										<TableCell className="ps-basalt-table-edge font-medium text-basalt-foreground">
											<InlineCodeText text={row.rawPattern} />
										</TableCell>
										<TableCell>
											<ul className="space-y-basalt-space-sm">
												{groupImportTargets(row.targets).map((group) => (
													<li
														key={group.importPath}
														className="flex flex-wrap items-center gap-basalt-space-sm text-basalt-xs"
													>
														<span className="font-medium text-basalt-foreground">
															{group.symbols.join(", ")}
														</span>
														<Code>{group.importPath}</Code>
													</li>
												))}
											</ul>
										</TableCell>
										<TableCell className="pe-basalt-table-edge text-basalt-muted-foreground">
											<InlineCodeText text={row.notes} />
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
						"Delimited with <!-- basalt:start --> / <!-- basalt:end --> for idempotent updates",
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
