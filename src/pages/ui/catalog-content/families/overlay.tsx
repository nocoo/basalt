import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@nocoo/basalt/components/accordion";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@nocoo/basalt/components/alert-dialog";
import { Autocomplete } from "@nocoo/basalt/components/autocomplete";
import { Badge } from "@nocoo/basalt/components/badge";
import { Button } from "@nocoo/basalt/components/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@nocoo/basalt/components/collapsible";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuShortcut,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@nocoo/basalt/components/context-menu";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	type DialogSize,
	DialogTitle,
	DialogTrigger,
} from "@nocoo/basalt/components/dialog";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@nocoo/basalt/components/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@nocoo/basalt/components/hover-card";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from "@nocoo/basalt/components/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@nocoo/basalt/components/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@nocoo/basalt/components/table";
import { AlertTriangle, MousePointerClick } from "@nocoo/basalt/icons";
import { type ReactNode, useState } from "react";
import { catalogContentFamily } from "../../catalog-content";
import { catalogScenarioId } from "../../catalog-scenario";
import { provenanceFromLegacy } from "../../catalog-source";
import { CONFIRM_DIALOG_EXAMPLES } from "../../examples/confirm-dialog";
import SheetPanels from "../../examples/sheet/panels";
import sheetPanelsSource from "../../examples/sheet/panels?raw";
import { TOOLTIP_EXAMPLES } from "../../examples/tooltip";
import { API as accordionApi } from "../../generated/catalog-api/accordion";
import { API as alertDialogApi } from "../../generated/catalog-api/alert-dialog";
import { API as collapsibleApi } from "../../generated/catalog-api/collapsible";
import { API as confirmDialogApi } from "../../generated/catalog-api/confirm-dialog";
import { API as contextMenuApi } from "../../generated/catalog-api/context-menu";
import { API as dialogApi } from "../../generated/catalog-api/dialog";
import { API as dropdownMenuApi } from "../../generated/catalog-api/dropdown-menu";
import { API as hoverCardApi } from "../../generated/catalog-api/hover-card";
import { API as popoverApi } from "../../generated/catalog-api/popover";
import { API as sheetApi } from "../../generated/catalog-api/sheet";
import { API as tooltipApi } from "../../generated/catalog-api/tooltip";

function usage(name: string, from: string, sample: string, extraImports = ""): string {
	const extras = extraImports ? `${extraImports}\n` : "";
	return `${extras}import { ${name} } from "${from}";\n\nexport default function Example() {\n\treturn ${sample};\n}`;
}

function Preview({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<div className={className ?? "flex flex-wrap items-center gap-basalt-space-lg"}>{children}</div>
	);
}

function scenarioModule(code: string, imports: string[], helpers?: string): string {
	const importLines = imports.join("\n");
	const helpersBlock = helpers ? `\n\n${helpers}` : "";
	return `${importLines}${helpersBlock}\n\nexport default function Example() {\n\treturn (\n\t\t${code.split("\n").join("\n\t\t")}\n\t);\n}`;
}

const EXTRA_PROVENANCE = provenanceFromLegacy({
	repo: "pew",
	sha: "97a890fabe6e",
	file: "packages/web/src/components",
});

const DIALOG_LOREM = "Review pending permission changes before applying them across the workspace.";

const DIALOG_ACTIONS_HELPER = `function DialogActions({
	cancel = "Cancel",
	action = "Delete",
	actionVariant = "destructive",
}: {
	cancel?: string;
	action?: string;
	actionVariant?: "default" | "destructive";
}) {
	return (
		<>
			<DialogClose asChild>
				<Button variant="outline">{cancel}</Button>
			</DialogClose>
			<DialogClose asChild>
				<Button variant={actionVariant}>{action}</Button>
			</DialogClose>
		</>
	);
}`;

function DialogActions({
	cancel = "Cancel",
	action = "Delete",
	actionVariant = "destructive",
}: {
	cancel?: string;
	action?: string;
	actionVariant?: "default" | "destructive";
}) {
	return (
		<>
			<DialogClose asChild>
				<Button variant="outline">{cancel}</Button>
			</DialogClose>
			<DialogClose asChild>
				<Button variant={actionVariant}>{action}</Button>
			</DialogClose>
		</>
	);
}

function DialogSizesExample() {
	const sizes: { size: DialogSize; label: string; width: string }[] = [
		{ size: "sm", label: "Small", width: "288px" },
		{ size: "md", label: "Medium", width: "384px" },
		{ size: "lg", label: "Large", width: "512px" },
		{ size: "xl", label: "Extra Large", width: "768px" },
	];
	return (
		<Preview>
			{sizes.map(({ size, label, width }) => (
				<Dialog key={size}>
					<DialogTrigger asChild>
						<Button variant="outline">
							{label} ({width})
						</Button>
					</DialogTrigger>
					<DialogContent size={size}>
						<DialogHeader>
							<DialogTitle>{`${label} Dialog`}</DialogTitle>
							<DialogDescription>
								This size="{size}" dialog stays {width} wide on desktop.
							</DialogDescription>
						</DialogHeader>
						<div className="mt-basalt-layout overflow-auto rounded-basalt-md ring-1 ring-basalt-border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className="ps-basalt-table-edge">Care plan</TableHead>
										<TableHead>Care lead</TableHead>
										<TableHead>Status</TableHead>
										<TableHead className="pe-basalt-table-edge">Updated</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									<TableRow>
										<TableCell className="ps-basalt-table-edge">northwind-analytics</TableCell>
										<TableCell>Ada Lovelace</TableCell>
										<TableCell>On track</TableCell>
										<TableCell className="pe-basalt-table-edge">Mon</TableCell>
									</TableRow>
								</TableBody>
							</Table>
						</div>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant="outline">Done</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			))}
		</Preview>
	);
}

function DropdownMenuRichExample() {
	const [pinned, setPinned] = useState(true);
	const [density, setDensity] = useState("compact");
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline">Open</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuLabel inset>Actions</DropdownMenuLabel>
				<DropdownMenuGroup>
					<DropdownMenuItem inset>
						Copy
						<DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
					</DropdownMenuItem>
					<DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
						Pin to sidebar
					</DropdownMenuCheckboxItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuLabel inset>Density</DropdownMenuLabel>
				<DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
					<DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="default">Default</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
				<DropdownMenuSub>
					<DropdownMenuSubTrigger inset>Share</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuItem>Copy link</DropdownMenuItem>
						<DropdownMenuItem>Invite collaborator</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="destructive" inset>
					Delete
					<DropdownMenuShortcut>⌫</DropdownMenuShortcut>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

const CANVAS_BLOCKS = [
	{
		title: "Care schedule summary",
		detail: "Weekly adherence metrics, clinician notes, and follow-up tasks across cohorts.",
	},
	{
		title: "Telemetry snapshot",
		detail: "Resting heart rate, sleep continuity, and recovery windows from synced wearables.",
	},
] as const;

function ContextMenuRichExample() {
	const [wordWrap, setWordWrap] = useState(true);
	const [layout, setLayout] = useState("grid");
	const [lastAction, setLastAction] = useState("Ready · Right-click the canvas to test actions.");
	return (
		<div className="w-full space-y-basalt-space-lg">
			<ContextMenu>
				<ContextMenuTrigger asChild>
					<div className="flex w-full cursor-context-menu flex-col gap-basalt-card rounded-basalt-lg border border-dashed border-basalt-border bg-basalt-muted/40 p-basalt-card-lg transition-colors basalt-motion hover:bg-basalt-hover select-none">
						<div className="flex flex-wrap items-center justify-between gap-basalt-space-lg">
							<div className="flex items-center gap-basalt-space-lg">
								<MousePointerClick
									className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
									aria-hidden="true"
								/>
								<span className="text-basalt-base font-medium text-basalt-foreground">
									Design canvas
								</span>
							</div>
							<div className="flex flex-wrap items-center gap-basalt-space-sm">
								<Badge>{layout === "grid" ? "Grid view" : "List view"}</Badge>
								<Badge variant="outline">{wordWrap ? "Wrap: on" : "Wrap: off"}</Badge>
							</div>
						</div>
						<div
							className={
								layout === "grid"
									? "grid grid-cols-1 gap-basalt-space-lg sm:grid-cols-2"
									: "grid grid-cols-1 gap-basalt-space-lg"
							}
						>
							{CANVAS_BLOCKS.map((block) => (
								<LayerCard key={block.title} padding="sm" outlined className="min-w-0">
									<p className="text-basalt-sm font-medium text-basalt-foreground">{block.title}</p>
									<p
										className={
											wordWrap
												? "mt-basalt-space-sm text-basalt-sm text-basalt-muted-foreground"
												: "mt-basalt-space-sm truncate text-basalt-sm text-basalt-muted-foreground"
										}
									>
										{block.detail}
									</p>
								</LayerCard>
							))}
						</div>
						<p className="text-basalt-sm text-basalt-muted-foreground">
							Right-click anywhere on this surface to open actions.
						</p>
					</div>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuLabel inset>Selection</ContextMenuLabel>
					<ContextMenuGroup>
						<ContextMenuItem inset onSelect={() => setLastAction("Copied selection")}>
							Copy
							<ContextMenuShortcut>⌘C</ContextMenuShortcut>
						</ContextMenuItem>
						<ContextMenuCheckboxItem
							checked={wordWrap}
							onCheckedChange={(checked) => {
								setWordWrap(checked);
								setLastAction(checked ? "Enabled line wrapping" : "Disabled line wrapping");
							}}
						>
							Wrap lines
						</ContextMenuCheckboxItem>
					</ContextMenuGroup>
					<ContextMenuSeparator />
					<ContextMenuLabel inset>Layout</ContextMenuLabel>
					<ContextMenuRadioGroup
						value={layout}
						onValueChange={(next) => {
							setLayout(next);
							setLastAction(next === "grid" ? "Switched to grid view" : "Switched to list view");
						}}
					>
						<ContextMenuRadioItem value="grid">Grid view</ContextMenuRadioItem>
						<ContextMenuRadioItem value="list">List view</ContextMenuRadioItem>
					</ContextMenuRadioGroup>
					<ContextMenuSub>
						<ContextMenuSubTrigger inset>Export</ContextMenuSubTrigger>
						<ContextMenuSubContent>
							<ContextMenuItem onSelect={() => setLastAction("Exported JSON")}>
								Download JSON
							</ContextMenuItem>
							<ContextMenuItem onSelect={() => setLastAction("Exported CSV")}>
								Download CSV
							</ContextMenuItem>
						</ContextMenuSubContent>
					</ContextMenuSub>
					<ContextMenuSeparator />
					<ContextMenuItem
						variant="destructive"
						inset
						onSelect={() => setLastAction("Deleted draft")}
					>
						Delete
						<ContextMenuShortcut>⌫</ContextMenuShortcut>
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
			<p role="status" className="text-basalt-sm text-basalt-muted-foreground">
				{lastAction}
			</p>
		</div>
	);
}

export default catalogContentFamily({
	tooltip: {
		docs: {
			description: "Short contextual help on hover or focus.",
			usage: usage(
				"Tooltip, TooltipTrigger, TooltipContent, TooltipProvider",
				"@nocoo/basalt/components/tooltip",
				`<TooltipProvider>
	<Tooltip>
		<TooltipTrigger asChild>
			<Button>Hover</Button>
		</TooltipTrigger>
		<TooltipContent>Hint</TooltipContent>
	</Tooltip>
</TooltipProvider>`,
				'import { Button } from "@nocoo/basalt/components/button";',
			),
			variants: [],
			api: tooltipApi,
			provenance: provenanceFromLegacy({
				repo: "pew",
				sha: "97a890fabe6e",
				file: "packages/web/src/components/ui/tooltip.tsx",
			}),
		},
		examples: TOOLTIP_EXAMPLES,
	},
	accordion: {
		docs: {
			description:
				"Expandable sections. Supports single or multiple expansion modes, roving focus navigation, and full ref forwarding to native HTML elements (div for root/item/content, button for trigger).",
			usage: `import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@nocoo/basalt/components/accordion";

export default function Example() {
	return (
		<Accordion type="single" collapsible>
			<AccordionItem value="item-1">
				<AccordionTrigger>Is it accessible?</AccordionTrigger>
				<AccordionContent>Yes. It adheres to WAI-ARIA design patterns.</AccordionContent>
			</AccordionItem>
		</Accordion>
	);
}`,
			variants: [],
			api: accordionApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("accordion", "default"),
				title: "Default",
				code: scenarioModule(
					`<Accordion type="single" collapsible>
	<AccordionItem value="a">
		<AccordionTrigger>Item</AccordionTrigger>
		<AccordionContent>Body</AccordionContent>
	</AccordionItem>
</Accordion>`,
					[
						'import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@nocoo/basalt/components/accordion";',
					],
				),
				render: () => (
					<Accordion type="single" collapsible>
						<AccordionItem value="a">
							<AccordionTrigger>Item</AccordionTrigger>
							<AccordionContent>Body</AccordionContent>
						</AccordionItem>
					</Accordion>
				),
			},
		],
	},
	dialog: {
		docs: {
			description:
				"A window overlaid on the primary window, rendering the content underneath inert.",
			usage: `import { Button } from "@nocoo/basalt/components/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@nocoo/basalt/components/dialog";

export default function Example() {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant="outline">Delete</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogTitle>Delete Resource?</DialogTitle>
				<DialogDescription>
					This removes the selected workspace resource and its active schedule.
				</DialogDescription>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button variant="destructive">Delete</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}`,
			variants: [],
			api: dialogApi,
			provenance: provenanceFromLegacy({
				repo: "kumo",
				sha: "1159868dfe32",
				file: "packages/kumo/src/components/dialog/dialog.tsx",
			}),
		},
		examples: [
			{
				id: catalogScenarioId("dialog", "basic-dialog"),
				title: "Basic Dialog",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Click me</Button>
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Review changes</DialogTitle>
			<DialogDescription>${DIALOG_LOREM}</DialogDescription>
		</DialogHeader>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
					],
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="outline">Click me</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Review changes</DialogTitle>
								<DialogDescription>{DIALOG_LOREM}</DialogDescription>
							</DialogHeader>
						</DialogContent>
					</Dialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "sizes"),
				title: "Sizes",
				code: `import { Button } from "@nocoo/basalt/components/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	type DialogSize,
	DialogTitle,
	DialogTrigger,
} from "@nocoo/basalt/components/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@nocoo/basalt/components/table";

export default function Example() {
	const sizes: { size: DialogSize; label: string; width: string }[] = [
		{ size: "sm", label: "Small", width: "288px" },
		{ size: "md", label: "Medium", width: "384px" },
		{ size: "lg", label: "Large", width: "512px" },
		{ size: "xl", label: "Extra Large", width: "768px" },
	];
	return (
		<div className="flex flex-wrap items-center gap-basalt-space-lg">
			{sizes.map(({ size, label, width }) => (
				<Dialog key={size}>
					<DialogTrigger asChild>
						<Button variant="outline">
							{label} ({width})
						</Button>
					</DialogTrigger>
					<DialogContent size={size}>
						<DialogHeader>
							<DialogTitle>{\`\${label} Dialog\`}</DialogTitle>
							<DialogDescription>
								This size="{size}" dialog stays {width} wide on desktop.
							</DialogDescription>
						</DialogHeader>
						<div className="mt-basalt-layout overflow-auto rounded-basalt-md ring-1 ring-basalt-border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className="ps-basalt-table-edge">Care plan</TableHead>
										<TableHead>Care lead</TableHead>
										<TableHead>Status</TableHead>
										<TableHead className="pe-basalt-table-edge">Updated</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									<TableRow>
										<TableCell className="ps-basalt-table-edge">northwind-analytics</TableCell>
										<TableCell>Ada Lovelace</TableCell>
										<TableCell>On track</TableCell>
										<TableCell className="pe-basalt-table-edge">Mon</TableCell>
									</TableRow>
								</TableBody>
							</Table>
						</div>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant="outline">Done</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			))}
		</div>
	);
}`,
				render: () => <DialogSizesExample />,
			},
			{
				id: catalogScenarioId("dialog", "alert-dialog"),
				title: "Alert Dialog",
				code: scenarioModule(
					`<AlertDialog>
	<AlertDialogTrigger asChild>
		<Button variant="destructive">Delete Account</Button>
	</AlertDialogTrigger>
	<AlertDialogContent>
		<div className="mb-basalt-space-lg flex items-center gap-basalt-space-lg">
			<div className="flex h-10 w-10 items-center justify-center rounded-basalt-full bg-basalt-danger-solid/20">
				<AlertTriangle className="size-5 text-basalt-danger" aria-hidden="true" />
			</div>
			<AlertDialogTitle>Delete Account?</AlertDialogTitle>
		</div>
		<AlertDialogDescription>
			This action cannot be undone. All your data will be permanently removed from our care systems. Are you sure you want to proceed?
		</AlertDialogDescription>
		<div className="mt-basalt-layout flex justify-end gap-basalt-space-lg">
			<AlertDialogCancel>Cancel</AlertDialogCancel>
			<AlertDialogAction>Delete Account</AlertDialogAction>
		</div>
	</AlertDialogContent>
</AlertDialog>`,
					[
						'import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@nocoo/basalt/components/alert-dialog";',
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { AlertTriangle } from "@nocoo/basalt/icons";',
					],
				),
				render: () => (
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button variant="destructive">Delete Account</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<div className="mb-basalt-space-lg flex items-center gap-basalt-space-lg">
								<div className="flex h-10 w-10 items-center justify-center rounded-basalt-full bg-basalt-danger-solid/20">
									<AlertTriangle className="size-5 text-basalt-danger" aria-hidden="true" />
								</div>
								<AlertDialogTitle>Delete Account?</AlertDialogTitle>
							</div>
							<AlertDialogDescription>
								This action cannot be undone. All your data will be permanently removed from our
								care systems. Are you sure you want to proceed?
							</AlertDialogDescription>
							<div className="mt-basalt-layout flex justify-end gap-basalt-space-lg">
								<AlertDialogCancel>Cancel</AlertDialogCancel>
								<AlertDialogAction>Delete Account</AlertDialogAction>
							</div>
						</AlertDialogContent>
					</AlertDialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "confirmation-dialog"),
				title: "Confirmation Dialog",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="destructive">Delete care plan</Button>
	</DialogTrigger>
	<DialogContent disablePointerDismissal>
		<div className="mb-basalt-space-lg flex items-center gap-basalt-space-lg">
			<div className="flex h-10 w-10 items-center justify-center rounded-basalt-full bg-basalt-danger-solid/20">
				<AlertTriangle className="size-5 text-basalt-danger" aria-hidden="true" />
			</div>
			<DialogTitle>Delete care plan?</DialogTitle>
		</div>
		<DialogDescription>
			This action cannot be undone. This will permanently delete the care plan and all associated data.
		</DialogDescription>
		<DialogFooter>
			<DialogActions action="Delete" />
		</DialogFooter>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
						'import { AlertTriangle } from "@nocoo/basalt/icons";',
					],
					DIALOG_ACTIONS_HELPER,
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="destructive">Delete care plan</Button>
						</DialogTrigger>
						<DialogContent disablePointerDismissal>
							<div className="mb-basalt-space-lg flex items-center gap-basalt-space-lg">
								<div className="flex h-10 w-10 items-center justify-center rounded-basalt-full bg-basalt-danger-solid/20">
									<AlertTriangle className="size-5 text-basalt-danger" aria-hidden="true" />
								</div>
								<DialogTitle>Delete care plan?</DialogTitle>
							</div>
							<DialogDescription>
								This action cannot be undone. This will permanently delete the care plan and all
								associated data.
							</DialogDescription>
							<DialogFooter>
								<DialogActions action="Delete" />
							</DialogFooter>
						</DialogContent>
					</Dialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "with-actions"),
				title: "With Actions",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Delete</Button>
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Delete Resource?</DialogTitle>
			<DialogDescription>${DIALOG_LOREM}</DialogDescription>
		</DialogHeader>
		<DialogFooter>
			<DialogActions />
		</DialogFooter>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
					],
					DIALOG_ACTIONS_HELPER,
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="outline">Delete</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Delete Resource?</DialogTitle>
								<DialogDescription>{DIALOG_LOREM}</DialogDescription>
							</DialogHeader>
							<DialogFooter>
								<DialogActions />
							</DialogFooter>
						</DialogContent>
					</Dialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "custom-max-width"),
				title: "Custom Max Width",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Open capped dialog</Button>
	</DialogTrigger>
	<DialogContent size="xl" className="max-w-lg">
		<DialogHeader>
			<DialogTitle>Max width override</DialogTitle>
			<DialogDescription>
				This dialog uses className="max-w-lg" and stays capped around 512px on desktop.
			</DialogDescription>
		</DialogHeader>
		<LayerCard className="mt-basalt-space-lg truncate font-mono text-basalt-base">
			abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789
		</LayerCard>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { LayerCard } from "@nocoo/basalt/components/layer-card";',
						'import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
					],
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="outline">Open capped dialog</Button>
						</DialogTrigger>
						<DialogContent size="xl" className="max-w-lg">
							<DialogHeader>
								<DialogTitle>Max width override</DialogTitle>
								<DialogDescription>
									This dialog uses className="max-w-lg" and stays capped around 512px on desktop.
								</DialogDescription>
							</DialogHeader>
							<LayerCard className="mt-basalt-space-lg truncate font-mono text-basalt-base">
								abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789
							</LayerCard>
						</DialogContent>
					</Dialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "with-select"),
				title: "With Select",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Open Form</Button>
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Create Resource</DialogTitle>
			<DialogDescription className="mb-basalt-space-lg">
				Select a region for your new resource.
			</DialogDescription>
		</DialogHeader>
		<Select>
			<SelectTrigger aria-label="Region">
				<SelectValue placeholder="Select region..." />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="us-east">US East</SelectItem>
				<SelectItem value="us-west">US West</SelectItem>
				<SelectItem value="eu-west">EU West</SelectItem>
			</SelectContent>
		</Select>
		<DialogFooter>
			<DialogClose asChild>
				<Button variant="outline">Cancel</Button>
			</DialogClose>
			<Button>Create</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
						'import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nocoo/basalt/components/select";',
					],
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="outline">Open Form</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Create Resource</DialogTitle>
								<DialogDescription className="mb-basalt-space-lg">
									Select a region for your new resource.
								</DialogDescription>
							</DialogHeader>
							<Select>
								<SelectTrigger aria-label="Region">
									<SelectValue placeholder="Select region..." />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="us-east">US East</SelectItem>
									<SelectItem value="us-west">US West</SelectItem>
									<SelectItem value="eu-west">EU West</SelectItem>
								</SelectContent>
							</Select>
							<DialogFooter>
								<DialogClose asChild>
									<Button variant="outline">Cancel</Button>
								</DialogClose>
								<Button>Create</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "with-combobox"),
				title: "With Autocomplete",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Open Form</Button>
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Create Resource</DialogTitle>
			<DialogDescription className="mb-basalt-space-lg">
				Search and select a region for your new resource.
			</DialogDescription>
		</DialogHeader>
		<Autocomplete
			items={[
				{ value: "us-east", label: "US East" },
				{ value: "us-west", label: "US West" },
				{ value: "eu-west", label: "EU West" },
			]}
			placeholder="Search regions..."
		/>
		<DialogFooter>
			<DialogClose asChild>
				<Button variant="outline">Cancel</Button>
			</DialogClose>
			<Button>Create</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Autocomplete } from "@nocoo/basalt/components/autocomplete";',
						'import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
					],
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="outline">Open Form</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Create Resource</DialogTitle>
								<DialogDescription className="mb-basalt-space-lg">
									Search and select a region for your new resource.
								</DialogDescription>
							</DialogHeader>
							<Autocomplete
								items={[
									{ value: "us-east", label: "US East" },
									{ value: "us-west", label: "US West" },
									{ value: "eu-west", label: "EU West" },
								]}
								placeholder="Search regions..."
							/>
							<DialogFooter>
								<DialogClose asChild>
									<Button variant="outline">Cancel</Button>
								</DialogClose>
								<Button>Create</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				),
			},
			{
				id: catalogScenarioId("dialog", "with-dropdown"),
				title: "With Dropdown",
				code: scenarioModule(
					`<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Open Form</Button>
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Resource Actions</DialogTitle>
			<DialogDescription className="mb-basalt-space-lg">
				Choose an action for the selected resource.
			</DialogDescription>
		</DialogHeader>
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button>Actions</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>Edit</DropdownMenuItem>
				<DropdownMenuItem>Duplicate</DropdownMenuItem>
				<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
		<DialogFooter>
			<DialogClose asChild>
				<Button variant="outline">Done</Button>
			</DialogClose>
		</DialogFooter>
	</DialogContent>
</Dialog>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@nocoo/basalt/components/dialog";',
						'import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@nocoo/basalt/components/dropdown-menu";',
					],
				),
				render: () => (
					<Dialog>
						<DialogTrigger asChild>
							<Button variant="outline">Open Form</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Resource Actions</DialogTitle>
								<DialogDescription className="mb-basalt-space-lg">
									Choose an action for the selected resource.
								</DialogDescription>
							</DialogHeader>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button>Actions</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent>
									<DropdownMenuItem>Edit</DropdownMenuItem>
									<DropdownMenuItem>Duplicate</DropdownMenuItem>
									<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
							<DialogFooter>
								<DialogClose asChild>
									<Button variant="outline">Done</Button>
								</DialogClose>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				),
			},
		],
	},
	"alert-dialog": {
		docs: {
			description:
				"Confirm destructive work. Not dismissible by clicking outside. Forwards refs to native div, button, and heading elements.",
			usage: `import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@nocoo/basalt/components/alert-dialog";
import { Button } from "@nocoo/basalt/components/button";

export default function Example() {
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button variant="destructive">Delete Account</Button>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogTitle>Delete Account?</AlertDialogTitle>
				<AlertDialogDescription>
					This action cannot be undone. All your data will be permanently removed from our care systems.
				</AlertDialogDescription>
				<div className="mt-basalt-layout flex justify-end gap-basalt-space-lg">
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction>Delete Account</AlertDialogAction>
				</div>
			</AlertDialogContent>
		</AlertDialog>
	);
}`,
			variants: [],
			api: alertDialogApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("alert-dialog", "default"),
				title: "Default",
				code: `import { AlertDialog } from "@nocoo/basalt/components/alert-dialog";

export default function Example() {
	return <AlertDialog />;
}`,
				render: () => (
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button variant="destructive">Delete Account</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<div className="mb-basalt-space-lg flex items-center gap-basalt-space-lg">
								<div className="flex h-10 w-10 items-center justify-center rounded-basalt-full bg-basalt-danger-solid/20">
									<AlertTriangle className="size-5 text-basalt-danger" aria-hidden="true" />
								</div>
								<AlertDialogTitle>Delete Account?</AlertDialogTitle>
							</div>
							<AlertDialogDescription>
								This action cannot be undone. All your data will be permanently removed from our
								care systems.
							</AlertDialogDescription>
							<div className="mt-basalt-layout flex justify-end gap-basalt-space-lg">
								<AlertDialogCancel>Cancel</AlertDialogCancel>
								<AlertDialogAction>Delete Account</AlertDialogAction>
							</div>
						</AlertDialogContent>
					</AlertDialog>
				),
			},
		],
	},
	popover: {
		docs: {
			description: "Floating panel with a title and description.",
			usage: `import { Button } from "@nocoo/basalt/components/button";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from "@nocoo/basalt/components/popover";

export default function Example() {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline">Open Popover</Button>
			</PopoverTrigger>
			<PopoverContent>
				<PopoverTitle>Popover Title</PopoverTitle>
				<PopoverDescription>This is a popover.</PopoverDescription>
			</PopoverContent>
		</Popover>
	);
}`,
			variants: [],
			api: popoverApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("popover", "basic-popover"),
				title: "Basic Popover",
				code: scenarioModule(
					`<Popover>
	<PopoverTrigger asChild>
		<Button variant="outline">Open Popover</Button>
	</PopoverTrigger>
	<PopoverContent>
		<PopoverTitle>Popover Title</PopoverTitle>
		<PopoverDescription>This is a popover.</PopoverDescription>
	</PopoverContent>
</Popover>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@nocoo/basalt/components/popover";',
					],
				),
				render: () => (
					<Popover>
						<PopoverTrigger asChild>
							<Button variant="outline">Open Popover</Button>
						</PopoverTrigger>
						<PopoverContent>
							<PopoverTitle>Popover Title</PopoverTitle>
							<PopoverDescription>This is a popover.</PopoverDescription>
						</PopoverContent>
					</Popover>
				),
			},
			{
				id: catalogScenarioId("popover", "sides"),
				title: "Sides",
				code: scenarioModule(
					`<div className="flex flex-wrap items-center justify-center gap-basalt-space-lg py-basalt-space-lg">
	<Popover>
		<PopoverTrigger asChild>
			<Button variant="outline">Bottom</Button>
		</PopoverTrigger>
		<PopoverContent side="bottom">
			<PopoverTitle>Bottom</PopoverTitle>
			<PopoverDescription>Popover on bottom.</PopoverDescription>
		</PopoverContent>
	</Popover>
	<Popover>
		<PopoverTrigger asChild>
			<Button variant="outline">Top</Button>
		</PopoverTrigger>
		<PopoverContent side="top">
			<PopoverTitle>Top</PopoverTitle>
			<PopoverDescription>Popover on top.</PopoverDescription>
		</PopoverContent>
	</Popover>
	<Popover>
		<PopoverTrigger asChild>
			<Button variant="outline">Left</Button>
		</PopoverTrigger>
		<PopoverContent side="left">
			<PopoverTitle>Left</PopoverTitle>
			<PopoverDescription>Popover on left.</PopoverDescription>
		</PopoverContent>
	</Popover>
	<Popover>
		<PopoverTrigger asChild>
			<Button variant="outline">Right</Button>
		</PopoverTrigger>
		<PopoverContent side="right">
			<PopoverTitle>Right</PopoverTitle>
			<PopoverDescription>Popover on right.</PopoverDescription>
		</PopoverContent>
	</Popover>
</div>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@nocoo/basalt/components/popover";',
					],
				),
				render: () => (
					<div className="flex flex-wrap items-center justify-center gap-basalt-space-lg py-basalt-space-lg">
						{(["bottom", "top", "left", "right"] as const).map((side) => (
							<Popover key={side}>
								<PopoverTrigger asChild>
									<Button variant="outline">{side[0].toUpperCase() + side.slice(1)}</Button>
								</PopoverTrigger>
								<PopoverContent side={side}>
									<PopoverTitle>{side[0].toUpperCase() + side.slice(1)}</PopoverTitle>
									<PopoverDescription>Popover on {side}.</PopoverDescription>
								</PopoverContent>
							</Popover>
						))}
					</div>
				),
			},
		],
	},
	"dropdown-menu": {
		docs: {
			description:
				"Action menu with labels, separators, checkable items, radio groups, shortcuts, nested submenus, and destructive items.",
			usage: `import { Button } from "@nocoo/basalt/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from "@nocoo/basalt/components/dropdown-menu";

export default function Example() {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline">Open</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>
					Copy
					<DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}`,
			variants: [],
			api: dropdownMenuApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("dropdown-menu", "basic-dropdown"),
				title: "Basic Dropdown",
				code: `import { useState } from "react";
import { Button } from "@nocoo/basalt/components/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@nocoo/basalt/components/dropdown-menu";

export default function Example() {
	const [pinned, setPinned] = useState(true);
	const [density, setDensity] = useState("compact");
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline">Open</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuLabel inset>Actions</DropdownMenuLabel>
				<DropdownMenuGroup>
					<DropdownMenuItem inset>
						Copy
						<DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
					</DropdownMenuItem>
					<DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
						Pin to sidebar
					</DropdownMenuCheckboxItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuLabel inset>Density</DropdownMenuLabel>
				<DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
					<DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="default">Default</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
				<DropdownMenuSub>
					<DropdownMenuSubTrigger inset>Share</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuItem>Copy link</DropdownMenuItem>
						<DropdownMenuItem>Invite collaborator</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="destructive" inset>
					Delete
					<DropdownMenuShortcut>⌫</DropdownMenuShortcut>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}`,
				render: () => <DropdownMenuRichExample />,
			},
		],
	},
	"context-menu": {
		docs: {
			description:
				"Right-click context menu. Trigger opens a floating menu on secondary pointer click or long press, supporting grouped actions, checkables, submenus, shortcuts, and destructive items.",
			usage: `import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuShortcut,
	ContextMenuTrigger,
} from "@nocoo/basalt/components/context-menu";

export default function Example() {
	return (
		<ContextMenu>
			<ContextMenuTrigger asChild>
				<div className="flex min-h-28 w-full cursor-context-menu items-center justify-center rounded-basalt-lg border border-dashed border-basalt-border bg-basalt-muted/40 p-basalt-card text-basalt-sm text-basalt-muted-foreground">
					Right click anywhere here
				</div>
			</ContextMenuTrigger>
			<ContextMenuContent>
				<ContextMenuItem onSelect={() => console.log("copy")}>
					Copy
					<ContextMenuShortcut>⌘C</ContextMenuShortcut>
				</ContextMenuItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="destructive" onSelect={() => console.log("delete")}>
					Delete
				</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}`,
			variants: [],
			api: contextMenuApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("context-menu", "default"),
				title: "Workspace surface",
				code: `import { useState } from "react";
import { Badge } from "@nocoo/basalt/components/badge";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuShortcut,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@nocoo/basalt/components/context-menu";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { MousePointerClick } from "@nocoo/basalt/icons";

const CANVAS_BLOCKS = [
	{
		title: "Care schedule summary",
		detail: "Weekly adherence metrics, clinician notes, and follow-up tasks across cohorts.",
	},
	{
		title: "Telemetry snapshot",
		detail: "Resting heart rate, sleep continuity, and recovery windows from synced wearables.",
	},
] as const;

export default function Example() {
	const [wordWrap, setWordWrap] = useState(true);
	const [layout, setLayout] = useState("grid");
	const [lastAction, setLastAction] = useState("Ready · Right-click the canvas to test actions.");
	return (
		<div className="w-full space-y-basalt-space-lg">
			<ContextMenu>
				<ContextMenuTrigger asChild>
					<div className="flex w-full cursor-context-menu flex-col gap-basalt-card rounded-basalt-lg border border-dashed border-basalt-border bg-basalt-muted/40 p-basalt-card-lg transition-colors basalt-motion hover:bg-basalt-hover select-none">
						<div className="flex flex-wrap items-center justify-between gap-basalt-space-lg">
							<div className="flex items-center gap-basalt-space-lg">
								<MousePointerClick
									className="size-basalt-icon-lg shrink-0 text-basalt-muted-foreground"
									aria-hidden="true"
								/>
								<span className="text-basalt-base font-medium text-basalt-foreground">
									Design canvas
								</span>
							</div>
							<div className="flex flex-wrap items-center gap-basalt-space-sm">
								<Badge>{layout === "grid" ? "Grid view" : "List view"}</Badge>
								<Badge variant="outline">{wordWrap ? "Wrap: on" : "Wrap: off"}</Badge>
							</div>
						</div>
						<div
							className={
								layout === "grid"
									? "grid grid-cols-1 gap-basalt-space-lg sm:grid-cols-2"
									: "grid grid-cols-1 gap-basalt-space-lg"
							}
						>
							{CANVAS_BLOCKS.map((block) => (
								<LayerCard key={block.title} padding="sm" outlined className="min-w-0">
									<p className="text-basalt-sm font-medium text-basalt-foreground">{block.title}</p>
									<p
										className={
											wordWrap
												? "mt-basalt-space-sm text-basalt-sm text-basalt-muted-foreground"
												: "mt-basalt-space-sm truncate text-basalt-sm text-basalt-muted-foreground"
										}
									>
										{block.detail}
									</p>
								</LayerCard>
							))}
						</div>
						<p className="text-basalt-sm text-basalt-muted-foreground">
							Right-click anywhere on this surface to open actions.
						</p>
					</div>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuLabel inset>Selection</ContextMenuLabel>
					<ContextMenuGroup>
						<ContextMenuItem inset onSelect={() => setLastAction("Copied selection")}>
							Copy
							<ContextMenuShortcut>⌘C</ContextMenuShortcut>
						</ContextMenuItem>
						<ContextMenuCheckboxItem
							checked={wordWrap}
							onCheckedChange={(checked) => {
								setWordWrap(checked);
								setLastAction(checked ? "Enabled line wrapping" : "Disabled line wrapping");
							}}
						>
							Wrap lines
						</ContextMenuCheckboxItem>
					</ContextMenuGroup>
					<ContextMenuSeparator />
					<ContextMenuLabel inset>Layout</ContextMenuLabel>
					<ContextMenuRadioGroup
						value={layout}
						onValueChange={(next) => {
							setLayout(next);
							setLastAction(next === "grid" ? "Switched to grid view" : "Switched to list view");
						}}
					>
						<ContextMenuRadioItem value="grid">Grid view</ContextMenuRadioItem>
						<ContextMenuRadioItem value="list">List view</ContextMenuRadioItem>
					</ContextMenuRadioGroup>
					<ContextMenuSub>
						<ContextMenuSubTrigger inset>Export</ContextMenuSubTrigger>
						<ContextMenuSubContent>
							<ContextMenuItem onSelect={() => setLastAction("Exported JSON")}>
								Download JSON
							</ContextMenuItem>
							<ContextMenuItem onSelect={() => setLastAction("Exported CSV")}>
								Download CSV
							</ContextMenuItem>
						</ContextMenuSubContent>
					</ContextMenuSub>
					<ContextMenuSeparator />
					<ContextMenuItem variant="destructive" inset onSelect={() => setLastAction("Deleted draft")}>
						Delete
						<ContextMenuShortcut>⌫</ContextMenuShortcut>
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
			<p role="status" className="text-basalt-sm text-basalt-muted-foreground">
				{lastAction}
			</p>
		</div>
	);
}`,
				render: () => <ContextMenuRichExample />,
			},
		],
	},
	"hover-card": {
		docs: {
			description:
				"Preview on hover. Floating content card on trigger hover; wraps a built-in Portal and forwards refs with popper collision boundaries to native anchor and div elements.",
			usage: `import { Button } from "@nocoo/basalt/components/button";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@nocoo/basalt/components/hover-card";

export default function Example() {
	return (
		<HoverCard>
			<HoverCardTrigger asChild>
				<Button variant="outline">Hover</Button>
			</HoverCardTrigger>
			<HoverCardContent>Preview</HoverCardContent>
		</HoverCard>
	);
}`,
			variants: [],
			api: hoverCardApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("hover-card", "default"),
				title: "Default",
				code: `import { HoverCard } from "@nocoo/basalt/components/hover-card";

export default function Example() {
	return <HoverCard />;
}`,
				render: () => (
					<HoverCard>
						<HoverCardTrigger asChild>
							<Button variant="outline">Hover</Button>
						</HoverCardTrigger>
						<HoverCardContent>Preview</HoverCardContent>
					</HoverCard>
				),
			},
		],
	},
	sheet: {
		docs: {
			description:
				"Edge-anchored matte drawer with directional safe-area padding, viewport-bounded height, scroll fallback, and optional SheetBody for pinned headers and footers.",
			usage: `import { Button } from "@nocoo/basalt/components/button";
import {
	Sheet,
	SheetBody,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@nocoo/basalt/components/sheet";

export default function Example() {
	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button variant="outline">Open Sheet</Button>
			</SheetTrigger>
			<SheetContent side="right">
				<SheetHeader>
					<SheetTitle>Sheet Panel</SheetTitle>
					<SheetDescription>Drawer content anchored to viewport edge.</SheetDescription>
				</SheetHeader>
				<SheetBody>
					<p>Scrollable sheet body.</p>
				</SheetBody>
				<SheetFooter>
					<SheetClose asChild>
						<Button variant="outline">Close</Button>
					</SheetClose>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}`,
			variants: [],
			api: sheetApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("sheet", "default"),
				title: "Clinicional panels",
				code: sheetPanelsSource,
				render: () => <SheetPanels />,
			},
		],
	},
	collapsible: {
		docs: {
			description: "A composable disclosure for showing and hiding content.",
			usage: `import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@nocoo/basalt/components/collapsible";

export default function Example() {
	return (
		<Collapsible>
			<CollapsibleTrigger>How does this care plan work?</CollapsibleTrigger>
			<CollapsibleContent>This care plan is a React component library.</CollapsibleContent>
		</Collapsible>
	);
}`,
			variants: [],
			api: collapsibleApi,
			provenance: EXTRA_PROVENANCE,
		},
		examples: [
			{
				id: catalogScenarioId("collapsible", "with-default-styling"),
				title: "With Default Styling",
				code: scenarioModule(
					`<Collapsible>
	<CollapsibleTrigger>How does this care plan work?</CollapsibleTrigger>
	<CollapsibleContent>This care plan is a React component library.</CollapsibleContent>
</Collapsible>`,
					[
						'import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@nocoo/basalt/components/collapsible";',
					],
				),
				render: () => (
					<Collapsible>
						<CollapsibleTrigger>How does this care plan work?</CollapsibleTrigger>
						<CollapsibleContent>This care plan is a React component library.</CollapsibleContent>
					</Collapsible>
				),
			},
			{
				id: catalogScenarioId("collapsible", "custom-trigger"),
				title: "Custom Trigger",
				code: scenarioModule(
					`<Collapsible>
	<CollapsibleTrigger asChild>
		<Button variant="outline" size="sm">
			Show details
		</Button>
	</CollapsibleTrigger>
	<CollapsibleContent>Expanded copy.</CollapsibleContent>
</Collapsible>`,
					[
						'import { Button } from "@nocoo/basalt/components/button";',
						'import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@nocoo/basalt/components/collapsible";',
					],
				),
				render: () => (
					<Collapsible>
						<CollapsibleTrigger asChild>
							<Button variant="outline" size="sm">
								Show details
							</Button>
						</CollapsibleTrigger>
						<CollapsibleContent>Expanded copy.</CollapsibleContent>
					</Collapsible>
				),
			},
		],
	},
	"confirm-dialog": {
		docs: {
			description:
				"A controlled confirmation dialog with explicit loading, focus restoration to opener, and a Promise-based hook. The caller controls open/loading and is responsible for handling asynchronous action errors.",
			usage: `import { Button } from "@nocoo/basalt/components/button";
import { ConfirmDialog } from "@nocoo/basalt/components/confirm-dialog";
import { useState } from "react";

export default function Example() {
	const [open, setOpen] = useState(false);

	return (
		<>
			<Button variant="destructive" onClick={() => setOpen(true)}>
				Delete care plan
			</Button>
			<ConfirmDialog
				open={open}
				variant="destructive"
				title="Delete care plan?"
				description="This cannot be undone."
				confirmLabel="Delete"
				onOpenChange={setOpen}
				onConfirm={() => setOpen(false)}
			/>
		</>
	);
}`,
			variants: ["default", "destructive"],
			api: confirmDialogApi,
			provenance: provenanceFromLegacy({
				repo: "meowth",
				sha: "bb02d5a18e00",
				file: "apps/dashboard/src/components/ui/confirm-dialog.tsx",
			}),
		},
		examples: CONFIRM_DIALOG_EXAMPLES,
	},
});
