import { HeaderAction } from "@nocoo/basalt/components/app-header";
import { Popover, PopoverContent, PopoverTrigger } from "@nocoo/basalt/components/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@nocoo/basalt/components/tooltip";
import { useAccent } from "@nocoo/basalt/providers/accent";

export function AccentPicker() {
	const { accent, setAccent, swatches } = useAccent();
	const activeSwatch = swatches.find((swatch) => swatch.id === accent) ?? swatches[0];

	return (
		<Popover>
			<PopoverTrigger asChild>
				<HeaderAction label="Theme Palette">
					<span
						className="basalt-media-frame h-3.5 w-3.5 rounded-basalt-full"
						style={{ background: "hsl(var(--basalt-primary))" }}
						aria-hidden="true"
					/>
				</HeaderAction>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				collisionPadding={8}
				className="w-60 max-w-[calc(100vw-2rem)] p-basalt-space-lg"
			>
				<div className="mb-basalt-space-lg flex items-center justify-between gap-basalt-space-lg px-basalt-space-sm text-basalt-sm">
					<span className="text-basalt-muted-foreground">Theme Palette</span>
					<span className="font-medium text-basalt-foreground" data-active-accent-label>
						{activeSwatch?.label}
					</span>
				</div>
				<div className="grid grid-cols-6 justify-items-center gap-basalt-space-md [@media(pointer:coarse)]:grid-cols-4 [@media(pointer:coarse)]:gap-basalt-space-lg">
					{swatches.map((swatch) => {
						const selected = swatch.id === accent;
						return (
							<Tooltip key={swatch.id}>
								<TooltipTrigger asChild>
									<button
										type="button"
										title={swatch.label}
										className={`basalt-focus flex size-8 items-center justify-center rounded-basalt-md [@media(pointer:coarse)]:size-basalt-touch ${
											selected
												? "bg-basalt-selected ring-2 ring-basalt-primary"
												: "ring-1 ring-basalt-border"
										}`}
										aria-label={swatch.label}
										aria-pressed={selected}
										onClick={() => setAccent(swatch.id)}
									>
										<span
											className="basalt-media-frame h-4 w-4 rounded-basalt-full"
											style={{ background: `hsl(var(${swatch.token}))` }}
											aria-hidden="true"
										/>
									</button>
								</TooltipTrigger>
								<TooltipContent side="bottom">{swatch.label}</TooltipContent>
							</Tooltip>
						);
					})}
				</div>
			</PopoverContent>
		</Popover>
	);
}
