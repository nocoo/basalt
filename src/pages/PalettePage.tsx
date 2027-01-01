import { Button } from "@nocoo/basalt/components/button";
import { CHART_COLORS } from "@nocoo/basalt/components/chart";
import { Checkbox } from "@nocoo/basalt/components/checkbox";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@nocoo/basalt/components/collapsible";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { SectionRule } from "@nocoo/basalt/components/section-rule";
import { Switch } from "@nocoo/basalt/components/switch";
import { useAccent } from "@nocoo/basalt/providers/accent";
import { Check } from "lucide-react";
import { useId, useState } from "react";
import { AreaChart } from "@/components/charts/area";
import { DonutChart } from "@/components/charts/donut";
import { Gauge } from "@/components/charts/gauge";
import { GroupedBarChart } from "@/components/charts/grouped-bar";
import { LineChart } from "@/components/charts/line";
import { PaletteEditor } from "@/components/PaletteEditor";
import { ShowcasePage } from "@/components/ShowcasePage";
import { ThemeStudio } from "@/components/showcase/ThemeStudio";
import { formatPercent, formatUsd } from "@/lib/format";

// ── Mock data for example charts ──

const lineData = [
	{ name: "Jan", a: 4000, b: 2400, c: 1200 },
	{ name: "Feb", a: 3000, b: 3200, c: 1800 },
	{ name: "Mar", a: 5000, b: 2800, c: 2200 },
	{ name: "Apr", a: 4500, b: 3600, c: 1600 },
	{ name: "May", a: 6000, b: 3000, c: 2800 },
	{ name: "Jun", a: 5500, b: 4200, c: 2400 },
];

const pieData = [
	{ name: "Stocks", value: 45 },
	{ name: "Bonds", value: 20 },
	{ name: "Real Estate", value: 15 },
	{ name: "Crypto", value: 10 },
	{ name: "Cash", value: 10 },
].map((d, i) => ({ ...d, fill: CHART_COLORS[i] }));

const barData = [
	{ name: "Mon", income: 1200, expense: 800 },
	{ name: "Tue", income: 900, expense: 1100 },
	{ name: "Wed", income: 1500, expense: 700 },
	{ name: "Thu", income: 800, expense: 900 },
	{ name: "Fri", income: 2000, expense: 1200 },
];

const areaData = [
	{ name: "Jul", inflow: 6200, outflow: 4800 },
	{ name: "Aug", inflow: 5800, outflow: 5200 },
	{ name: "Sep", inflow: 7100, outflow: 4900 },
	{ name: "Oct", inflow: 6500, outflow: 5500 },
	{ name: "Nov", inflow: 8200, outflow: 6100 },
];

// ── Color swatch data ──

interface TokenSwatch {
	token: string;
	label: string;
	tier?: string;
}

const baseColors: readonly TokenSwatch[] = [
	{ token: "--basalt-background", label: "Background", tier: "L0" },
	{ token: "--basalt-card", label: "Card", tier: "L1" },
	{ token: "--basalt-secondary", label: "Secondary", tier: "L2" },
	{ token: "--basalt-bright", label: "Bright", tier: "L3" },
	{ token: "--basalt-popover", label: "Popover" },
	{ token: "--basalt-foreground", label: "Foreground" },
	{ token: "--basalt-muted", label: "Muted" },
	{ token: "--basalt-muted-foreground", label: "Muted FG" },
	{ token: "--basalt-accent", label: "Accent" },
	{ token: "--basalt-primary", label: "Primary" },
	{ token: "--basalt-link", label: "Link" },
	{ token: "--basalt-border", label: "Border" },
	{ token: "--basalt-input", label: "Input" },
	{ token: "--basalt-track-border", label: "Track Border" },
	{ token: "--basalt-success", label: "Success" },
	{ token: "--basalt-success-tint", label: "Success Tint" },
	{ token: "--basalt-success-solid", label: "Success Solid" },
	{ token: "--basalt-info", label: "Info" },
	{ token: "--basalt-info-tint", label: "Info Tint" },
	{ token: "--basalt-info-solid", label: "Info Solid" },
	{ token: "--basalt-warning", label: "Warning" },
	{ token: "--basalt-warning-tint", label: "Warning Tint" },
	{ token: "--basalt-warning-solid", label: "Warning Solid" },
	{ token: "--basalt-danger", label: "Danger" },
	{ token: "--basalt-danger-tint", label: "Danger Tint" },
	{ token: "--basalt-danger-solid", label: "Danger Solid" },
];

const utilityColors: readonly TokenSwatch[] = [
	{ token: "--basalt-chart-axis", label: "Axis Text" },
	{ token: "--basalt-chart-muted", label: "Muted Fill" },
];

// ── Components ──

function Swatch({ token, label, tier }: TokenSwatch) {
	return (
		<div className="flex w-28 flex-col items-center gap-basalt-card-sm">
			<div
				className="basalt-media-frame size-12 rounded-basalt-md"
				style={{ background: `hsl(var(${token}))` }}
			/>
			<p className="flex items-center justify-center gap-basalt-space-sm text-center text-basalt-sm font-medium text-basalt-foreground">
				<span>{label}</span>
				{tier && (
					<span className="rounded-basalt-xs bg-basalt-well px-basalt-space-sm py-basalt-space-sm font-basalt-mono text-basalt-sm text-basalt-muted-foreground">
						{tier}
					</span>
				)}
			</p>
			<code className="break-all text-center text-basalt-sm text-basalt-muted-foreground">
				{token}
			</code>
		</div>
	);
}

export default function PalettePage() {
	const { accent, setAccent, swatches } = useAccent();
	const [preview, setPreview] = useState(false);
	const previewId = useId();

	return (
		<ShowcasePage
			title="Color palette"
			description="Twelve candy accents for controls. Five steady colors for data. Make the interface yours without changing the meaning of a chart."
		>
			<SectionRule title="Control accents · 12 colors">
				<div className="space-y-basalt-card">
					<LayerCard className="space-y-basalt-card">
						<p className="max-w-3xl text-basalt-base leading-basalt-relaxed text-basalt-muted-foreground">
							Inspired by the translucent iMac and the playful iPhone 5C. Choose an accent for
							buttons, links and focus rings.
						</p>
						<div
							className="grid grid-cols-3 gap-basalt-layout sm:grid-cols-4 xl:grid-cols-6"
							role="group"
							aria-label="Control accents · 12 colors"
						>
							{swatches.map((color) => (
								<button
									key={color.id}
									type="button"
									aria-label={color.label}
									aria-pressed={color.id === accent}
									data-accent-choice={color.id}
									onClick={() => setAccent(color.id)}
									className={`basalt-focus group min-w-0 rounded-basalt-lg border p-basalt-card-sm text-left transition-colors basalt-motion ${color.id === accent ? "border-basalt-primary bg-basalt-selected" : "border-basalt-border hover:border-basalt-primary/50"}`}
								>
									<span
										data-accent-swatch={color.id}
										className="basalt-media-frame block h-16 rounded-basalt-sm sm:h-20"
										style={{ background: `hsl(var(${color.token}))` }}
									/>
									<span className="mt-basalt-card-sm flex items-center justify-between gap-basalt-space-sm px-basalt-space-sm text-basalt-sm font-medium text-basalt-foreground">
										{color.label}
										{color.id === accent && (
											<Check
												className="size-basalt-icon shrink-0 text-basalt-link"
												aria-hidden="true"
											/>
										)}
									</span>
								</button>
							))}
						</div>
					</LayerCard>
					<LayerCard
						data-palette-preview
						className="flex flex-wrap items-center gap-x-basalt-card-sm gap-y-basalt-card-sm"
					>
						<Button aria-pressed={preview} onClick={() => setPreview(!preview)}>
							{preview ? "Selected" : "Preview primary"}
						</Button>
						<label
							htmlFor={`${previewId}-check`}
							className="flex items-center gap-basalt-space-lg text-basalt-sm"
						>
							<Checkbox id={`${previewId}-check`} defaultChecked />
							Selected option
						</label>
						<label
							htmlFor={`${previewId}-switch`}
							className="flex items-center gap-basalt-space-lg text-basalt-sm"
						>
							<Switch id={`${previewId}-switch`} defaultChecked />
							Enabled option
						</label>
						<span className="text-basalt-sm text-basalt-muted-foreground">
							Text and button shades adapt for contrast.
						</span>
					</LayerCard>
					<PaletteEditor />
				</div>
			</SectionRule>

			<SectionRule title="Theme Studio">
				<ThemeStudio />
			</SectionRule>

			<SectionRule title="Chart palette · 5 colors">
				<LayerCard>
					<p className="mb-basalt-card max-w-3xl text-basalt-base leading-basalt-relaxed text-basalt-muted-foreground">
						Blue, pink, green and yellow match the classic control palette, with the existing gray
						alongside them. Chart colors stay fixed when you choose or customize an accent.
					</p>
					<div className="grid grid-cols-5 gap-basalt-layout" data-chart-palette>
						{CHART_COLORS.map((color, index) => (
							<div key={color} className="min-w-0 space-y-basalt-card-sm">
								<div
									className="basalt-media-frame h-12 rounded-basalt-md"
									style={{ background: color }}
									data-chart-swatch={index}
								/>
								<p className="text-basalt-sm text-basalt-muted-foreground">
									{["Blue", "Pink", "Green", "Yellow", "Gray"][index]}
								</p>
							</div>
						))}
					</div>
				</LayerCard>
			</SectionRule>

			<div className="grid grid-cols-1 gap-x-basalt-layout gap-y-basalt-layout-lg lg:grid-cols-2">
				{/* Line Chart */}
				<SectionRule title="Line Chart">
					<LayerCard className="flex flex-col">
						<LineChart
							data={lineData.map((row) => ({ x: row.name, y: row.a, y2: row.b, y3: row.c }))}
							series={[
								{ key: "y", label: "Series A" },
								{ key: "y2", label: "Series B" },
								{ key: "y3", label: "Series C" },
							]}
							ariaLabel="Example multi-series line chart"
							className="min-h-[12.5rem] w-full flex-1"
							showAxes
							showLegend
						/>
					</LayerCard>
				</SectionRule>

				<SectionRule title="Donut Chart">
					<LayerCard className="flex flex-col">
						<div className="flex flex-1 flex-col items-center justify-center">
							<DonutChart
								data={pieData}
								ariaLabel="Example donut chart showing asset allocation"
								className="h-[11.25rem] w-[11.25rem]"
								valueFormatter={formatPercent}
							/>
							<div className="mt-basalt-card flex w-full flex-wrap items-center justify-center gap-x-basalt-card-lg gap-y-basalt-card-sm">
								{pieData.map((item, i) => (
									<div
										key={item.name}
										className="flex min-w-basalt-14 flex-col items-center gap-basalt-space-sm"
									>
										<span className="font-basalt-display text-basalt-base font-medium tabular-nums text-basalt-foreground">
											{item.value}%
										</span>
										<div className="flex items-center gap-basalt-space-md whitespace-nowrap">
											<div
												className="size-basalt-2 shrink-0 rounded-basalt-full"
												style={{ background: CHART_COLORS[i] }}
											/>
											<span className="text-basalt-sm text-basalt-muted-foreground">
												{item.name}
											</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</LayerCard>
				</SectionRule>

				<SectionRule title="Grouped Bar Chart">
					<LayerCard className="flex flex-col">
						<GroupedBarChart
							data={barData.map((row) => ({ x: row.name, y: row.income, y2: row.expense }))}
							series={[
								{ key: "y", label: "Care Visits" },
								{ key: "y2", label: "Recovery" },
							]}
							ariaLabel="Example grouped bar chart showing income vs expense"
							className="min-h-[12.5rem] w-full flex-1"
							showAxes
							showLegend
							valueFormatter={formatUsd}
						/>
					</LayerCard>
				</SectionRule>

				<SectionRule title="Area Chart (Positive / Negative)">
					<LayerCard className="flex flex-col">
						<AreaChart
							data={areaData.map((row) => ({ x: row.name, y: row.inflow, y2: row.outflow }))}
							series={[
								{ key: "y", label: "Inflow" },
								{ key: "y2", label: "Outflow" },
							]}
							ariaLabel="Example area chart showing positive and negative cash flow"
							className="min-h-[12.5rem] w-full flex-1"
							showAxes
							showLegend
							valueFormatter={formatUsd}
						/>
					</LayerCard>
				</SectionRule>

				<SectionRule title="Ring tracks">
					<LayerCard>
						<LayerCard.Header
							data-palette-rings
							className="flex flex-wrap items-center justify-center gap-basalt-card"
						>
							{[0, 64, 100].map((value) => (
								<Gauge
									key={value}
									value={value}
									valueFormatter={(number) => `${number}%`}
									ariaLabel={`Ring tracks ${value}%`}
									className="h-28 w-28"
								/>
							))}
						</LayerCard.Header>
						<LayerCard.Body>
							<p className="text-basalt-sm leading-basalt-relaxed text-basalt-muted-foreground">
								Empty, partial and complete. A quiet surface-colored track shows the remaining
								capacity; values keep the same readable text color.
							</p>
						</LayerCard.Body>
					</LayerCard>
				</SectionRule>
			</div>
			<Collapsible asChild>
				<LayerCard>
					<LayerCard.Header asChild>
						<CollapsibleTrigger className="w-full hover:bg-basalt-hover">
							Surface and utility tokens
						</CollapsibleTrigger>
					</LayerCard.Header>
					<CollapsibleContent unstyled>
						<LayerCard.Body className="flex flex-wrap gap-basalt-card-sm border-t border-basalt-border">
							{[...baseColors, ...utilityColors].map((color) => (
								<Swatch
									key={color.token}
									token={color.token}
									label={color.label}
									tier={color.tier}
								/>
							))}
						</LayerCard.Body>
					</CollapsibleContent>
				</LayerCard>
			</Collapsible>
		</ShowcasePage>
	);
}
