import { Button } from "@nocoo/basalt/components/button";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { toast } from "@nocoo/basalt/components/toast";
import { CalendarCheck, ClipboardCheck, HeartPulse, Pill, Zap } from "lucide-react";

const actions = [
	{
		icon: CalendarCheck,
		label: "Book Visit",
		feedback: "Visit request queued (demo).",
		color: "bg-basalt-primary/10 text-basalt-link",
	},
	{
		icon: HeartPulse,
		label: "Log Vitals",
		feedback: "Vitals check-in logged (demo).",
		color: "bg-basalt-success/10 text-basalt-success",
	},
	{
		icon: Pill,
		label: "Add Medication",
		feedback: "Medication entry added (demo).",
		color: "bg-basalt-danger-tint text-basalt-danger",
	},
	{
		icon: ClipboardCheck,
		label: "Save Check-in",
		feedback: "Daily check-in saved (demo).",
		color: "bg-basalt-info/10 text-basalt-info",
	},
] as const;

export function ActionGridCard() {
	return (
		<LayerCard className="flex flex-col h-full">
			<LayerCard.Header className="flex-col items-start">
				<div className="flex items-center gap-basalt-space-lg">
					<Zap className="size-basalt-icon text-basalt-muted-foreground" aria-hidden="true" />
					<h2 className="text-basalt-lg font-semibold text-basalt-foreground">Quick Actions</h2>
				</div>
			</LayerCard.Header>
			<LayerCard.Body className="min-h-0 flex-1 flex flex-col gap-basalt-card-sm">
				<div className="flex-1 grid grid-cols-2 gap-basalt-card">
					{actions.map((action) => (
						<Button
							variant="secondary"
							size="tile"
							type="button"
							key={action.label}
							onClick={() => toast.success(action.feedback)}
						>
							<div
								className={`flex h-9 w-9 items-center justify-center rounded-basalt-md ${action.color}`}
							>
								<action.icon className="size-basalt-icon-lg" aria-hidden="true" />
							</div>
							<span className="text-basalt-sm text-basalt-foreground">{action.label}</span>
						</Button>
					))}
				</div>
			</LayerCard.Body>
		</LayerCard>
	);
}
