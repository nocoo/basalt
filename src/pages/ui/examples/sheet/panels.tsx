import { Button } from "@nocoo/basalt/components/button";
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

export default function SheetPanels() {
	return (
		<div className="flex flex-wrap gap-basalt-space-lg">
			{(["right", "left", "top", "bottom"] as const).map((side) => (
				<Sheet key={side}>
					<SheetTrigger asChild>
						<Button variant="outline">Open {side} panel</Button>
					</SheetTrigger>
					<SheetContent side={side}>
						<SheetHeader>
							<SheetTitle>Account overview</SheetTitle>
							<SheetDescription>
								The panel slides from the {side} with safe-area padding and scrollable body
								overflow.
							</SheetDescription>
						</SheetHeader>
						<SheetBody>
							<dl className="grid grid-cols-2 gap-basalt-space-lg py-basalt-space-lg text-basalt-base">
								<dt className="text-basalt-muted-foreground">Company</dt>
								<dd>Harbor Health</dd>
								<dt className="text-basalt-muted-foreground">Account owner</dt>
								<dd>Alex Morgan</dd>
								<dt className="text-basalt-muted-foreground">Stage</dt>
								<dd>Expansion</dd>
							</dl>
						</SheetBody>
						<SheetFooter>
							<SheetClose asChild>
								<Button variant="outline">Close panel</Button>
							</SheetClose>
						</SheetFooter>
					</SheetContent>
				</Sheet>
			))}
		</div>
	);
}
