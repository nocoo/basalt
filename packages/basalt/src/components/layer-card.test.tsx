import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, Fragment } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { LayerCard, type LayerCardProps } from "./layer-card";

function acceptLayerCardProps(_props: LayerCardProps) {}

describe("LayerCard", () => {
	it("gives a disclosure trigger header insets without double padding or another button", () => {
		render(
			<Collapsible asChild>
				<LayerCard>
					<LayerCard.Header asChild>
						<CollapsibleTrigger>Details</CollapsibleTrigger>
					</LayerCard.Header>
					<CollapsibleContent unstyled>
						<LayerCard.Body>Expanded content</LayerCard.Body>
					</CollapsibleContent>
				</LayerCard>
			</Collapsible>,
		);
		const trigger = screen.getByRole("button", { name: "Details" });
		expect(trigger).toHaveAttribute("data-slot", "card-header");
		expect(trigger).toHaveAttribute("data-as-child", "true");
		expect(trigger).toHaveClass(
			"basalt-focus",
			"basalt-focus-inset",
			"items-center",
			"rounded-t-basalt-card",
			"last:rounded-b-basalt-card",
			"data-[state=closed]:rounded-b-basalt-card",
			"px-basalt-card",
			"py-basalt-card-sm",
			"justify-between",
			"gap-basalt-space-lg",
			"data-[state=open]:border-b",
			"data-[state=open]:border-basalt-border",
		);
		expect(trigger).not.toHaveClass("border-b");
		expect(trigger.parentElement).toHaveAttribute("data-card-structured", "true");
		expect(trigger.parentElement).not.toHaveClass("p-basalt-card");
		fireEvent.click(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByText("Expanded content")).toHaveClass("p-basalt-card");
		expect(screen.getAllByRole("button")).toHaveLength(1);
	});
	it("contains a full-card button focus and uses the card radius", () => {
		render(
			<LayerCard>
				<LayerCard.Header asChild>
					<Button variant="ghost">Open card</Button>
				</LayerCard.Header>
			</LayerCard>,
		);
		const button = screen.getByRole("button", { name: "Open card" });
		expect(button).toHaveClass(
			"basalt-focus-inset",
			"rounded-t-basalt-card",
			"last:rounded-b-basalt-card",
		);
		expect(button).not.toHaveClass("rounded-basalt-md");
		expect(button.parentElement).toHaveClass("overflow-hidden");
	});
	it("paints an unstructured surface with default padding", () => {
		render(<LayerCard>Body</LayerCard>);
		const root = screen.getByText("Body");
		expect(root).toHaveAttribute("data-basalt-surface");
		expect(root.className).toContain("p-basalt-card");
		expect(root.className).not.toContain("bg-basalt-bright");
		expect(root).toHaveClass("ring-1", "ring-inset", "ring-basalt-border/80", "shadow-basalt-card");
	});

	it("raises a well without a muted tray", () => {
		render(
			<LayerCard>
				<LayerCard.Header>Next Steps</LayerCard.Header>
				<LayerCard.Well>Hello</LayerCard.Well>
			</LayerCard>,
		);
		const header = screen.getByText("Next Steps");
		const body = screen.getByText("Hello");
		expect(header).toHaveClass("text-basalt-lg", "font-semibold", "text-basalt-foreground");
		expect(header.className).not.toContain("bg-basalt-muted");
		expect(body).toHaveAttribute("data-basalt-surface");
		expect(body.className).toContain("p-basalt-card");
		expect(body.parentElement?.className).not.toContain("p-basalt-card");
		expect(body.parentElement).toHaveAttribute("data-basalt-surface");
	});

	it("keeps a single surface for ordinary element children", () => {
		render(
			<LayerCard>
				<span>Plain</span>
			</LayerCard>,
		);
		const label = screen.getByText("Plain");
		const root = label.parentElement;
		expect(label.tagName).toBe("SPAN");
		expect(root).toHaveAttribute("data-basalt-surface");
		expect(root?.className).toContain("p-basalt-card");
		expect(root?.className).not.toContain("bg-basalt-muted");
		expect(root?.className).not.toContain("flex-col");
	});

	it("recurses through a fragment to recognize a nested well section", () => {
		render(
			<LayerCard>
				<Fragment key="nested">
					<span>Lead</span>
					<LayerCard.Well>Raised</LayerCard.Well>
				</Fragment>
			</LayerCard>,
		);
		const lead = screen.getByText("Lead");
		const body = screen.getByText("Raised");
		const root = lead.parentElement;
		expect(root).toHaveAttribute("data-basalt-surface");
		expect(root?.className).toContain("flex-col");
		expect(root?.className).not.toContain("p-basalt-card");
		expect(body).toHaveAttribute("data-basalt-surface");
		expect(body.parentElement).toBe(root);
	});

	it("layers from a direct well without a preceding header", () => {
		render(
			<LayerCard>
				<LayerCard.Well>Solo</LayerCard.Well>
			</LayerCard>,
		);
		const body = screen.getByText("Solo");
		expect(body).toHaveAttribute("data-basalt-surface");
		expect(body.parentElement).toHaveAttribute("data-basalt-surface");
		expect(body.parentElement?.className).toContain("flex-col");
	});

	it("accepts className and native div props and rejects a wrong className type", () => {
		acceptLayerCardProps({ className: "w-[15.625rem]", padding: "md" });
		acceptLayerCardProps({
			id: "card",
			role: "region",
			style: { display: "block" },
			"aria-label": "Card",
			onClick: () => undefined,
		});
		// @ts-expect-error className must be a string
		acceptLayerCardProps({ className: 1 });
		// @ts-expect-error padding must be a supported spacing token
		acceptLayerCardProps({ padding: "xxl" });
	});

	it("applies optional root padding without changing the default surface", () => {
		const { rerender } = render(<LayerCard data-testid="card">Body</LayerCard>);
		const card = screen.getByTestId("card");
		expect(card).toHaveClass("p-basalt-card");
		expect(card).toHaveAttribute("data-card-padding", "md");

		rerender(
			<LayerCard data-testid="card" padding="none">
				Body
			</LayerCard>,
		);
		expect(card).not.toHaveClass("p-basalt-card-sm", "p-basalt-card", "p-basalt-card-lg");
		expect(card).toHaveAttribute("data-card-padding", "none");

		for (const [padding, className] of [
			["sm", "p-basalt-card-sm"],
			["md", "p-basalt-card"],
			["lg", "p-basalt-card-lg"],
			["xl", "p-basalt-card-xl"],
		] as const) {
			rerender(
				<LayerCard data-testid="card" padding={padding}>
					Body
				</LayerCard>,
			);
			expect(card).toHaveClass(className);
			expect(card).toHaveAttribute("data-card-padding", padding);
		}
	});

	it("forces root padding off when slots are present", () => {
		render(
			<LayerCard padding="lg" aria-label="Deployment">
				<LayerCard.Header data-testid="header">Release</LayerCard.Header>
				<LayerCard.Body data-testid="body">Ready to deploy</LayerCard.Body>
				<LayerCard.Footer data-testid="footer">Actions</LayerCard.Footer>
			</LayerCard>,
		);
		expect(screen.getByLabelText("Deployment")).not.toHaveClass("p-basalt-card-lg");
		expect(screen.getByLabelText("Deployment")).not.toHaveAttribute("data-card-padding");
		expect(screen.getByLabelText("Deployment").className).toContain(
			"[data-slot=card-body]]:pt-basalt-card-sm",
		);
		expect(screen.getByLabelText("Deployment").className).toContain(
			"[&>[data-slot=card-header]:not([data-divided]):not([data-as-child]):not(:has(+[data-slot=card-body])):not(:has(+[data-slot=card-well]))]:pb-basalt-card",
		);
		expect(screen.getByLabelText("Deployment").className).toContain(
			"[&>[data-slot=card-header][data-divided]+[data-basalt-code][data-code-attached]]:border-t-0",
		);
		expect(screen.getByLabelText("Deployment")).toHaveAttribute("data-basalt-surface");
		expect(screen.getByTestId("header")).toHaveClass(
			"items-center",
			"px-basalt-card",
			"pt-basalt-card",
			"pb-0",
			"gap-basalt-space-lg",
		);
		expect(screen.getByTestId("header")).not.toHaveAttribute("data-as-child");
		expect(screen.getByTestId("header")).not.toHaveClass(
			"border-b",
			"p-basalt-card",
			"items-start",
		);
		expect(screen.getByTestId("body")).toHaveClass("p-basalt-card");
		expect(screen.getByTestId("body")).not.toHaveAttribute("data-basalt-surface");
		expect(screen.getByTestId("footer")).toHaveAttribute("data-slot", "card-footer");
		expect(screen.getByTestId("footer")).toHaveClass(
			"mt-auto",
			"border-t",
			"justify-end",
			"px-basalt-card",
			"py-basalt-card-sm",
		);
	});

	it("omits the header rule and aligns header-to-well slot hooks when a well follows", () => {
		render(
			<LayerCard>
				<LayerCard.Header data-testid="header">Timeline</LayerCard.Header>
				<LayerCard.Well data-testid="well">Event</LayerCard.Well>
			</LayerCard>,
		);
		const header = screen.getByTestId("header");
		const well = screen.getByTestId("well");
		const root = well.parentElement;
		expect(header.className).not.toContain("border-b");
		expect(well).toHaveAttribute("data-basalt-surface");
		expect(well).toHaveAttribute("data-slot", "card-well");
		expect(well).toHaveClass("min-w-0", "flex-1", "p-basalt-card");
		expect(well).not.toHaveAttribute("data-outlined");
		expect(root?.className).not.toContain("p-basalt-card");
		expect(root?.className).toContain(
			"[&>[data-slot=card-header]:not([data-divided]):has(+[data-slot=card-well])]:pb-basalt-card-sm",
		);
		expect(root?.className).toContain(
			"[&>[data-slot=card-header]:not([data-divided])+[data-slot=card-well]]:border-t",
		);
		expect(root?.className).toContain("[&>[data-slot=card-body]+[data-slot=card-well]]:border-t");
	});

	it("only divides an ordinary header when explicitly requested", () => {
		const { rerender } = render(
			<LayerCard>
				<Fragment key="sections">
					<LayerCard.Header divided data-testid="header">
						Heading
					</LayerCard.Header>
					<LayerCard.Body>Body</LayerCard.Body>
				</Fragment>
			</LayerCard>,
		);
		expect(screen.getByTestId("header")).toHaveClass(
			"items-center",
			"p-basalt-card",
			"border-b",
			"border-basalt-border",
			"gap-basalt-space-lg",
		);
		expect(screen.getByTestId("header")).not.toHaveClass("items-start");
		expect(screen.getByTestId("header")).not.toHaveAttribute("divided");
		expect(screen.getByTestId("header")).toHaveAttribute("data-divided", "true");
		rerender(
			<LayerCard>
				<LayerCard.Header divided={false} data-testid="header">
					Heading
				</LayerCard.Header>
				<LayerCard.Body>Body</LayerCard.Body>
			</LayerCard>,
		);
		expect(screen.getByTestId("header")).not.toHaveClass("border-b", "p-basalt-card");
		expect(screen.getByTestId("header")).toHaveClass("px-basalt-card", "pt-basalt-card", "pb-0");
	});

	it("strengthens an outlined ring while retaining the matte card shadow and data-outlined", () => {
		render(
			<LayerCard outlined data-testid="card">
				<LayerCard.Well outlined data-testid="well">
					Body
				</LayerCard.Well>
			</LayerCard>,
		);
		expect(screen.getByTestId("card")).toHaveAttribute("data-outlined", "true");
		expect(screen.getByTestId("card")).toHaveClass("ring-1", "ring-basalt-border");
		expect(screen.getByTestId("card")).toHaveClass("shadow-basalt-card");
		expect(screen.getByTestId("well")).toHaveAttribute("data-outlined", "true");
	});

	it("renders an accessible loading state with reduced-motion-safe skeletons", () => {
		render(
			<LayerCard>
				<LayerCard.Loading label="Loading metrics" data-testid="loading" />
			</LayerCard>,
		);
		const loading = screen.getByRole("status", { name: "Loading metrics" });
		expect(loading).toBe(screen.getByTestId("loading"));
		expect(loading).toHaveClass("space-y-basalt-space-lg", "p-basalt-card");
		expect(loading.parentElement?.className).not.toContain("p-basalt-card");
		const skeletons = loading.querySelectorAll('[aria-hidden="true"]');
		expect(skeletons).toHaveLength(3);
		for (const skeleton of skeletons) {
			expect(skeleton.querySelector("span")).toHaveClass("motion-reduce:animate-none");
		}
	});

	it("renders a reusable empty state and forwards native props", () => {
		const onClick = vi.fn();
		render(
			<LayerCard>
				<LayerCard.Empty
					title="No activity"
					description="New events will appear here."
					icon={<svg aria-label="Inbox" />}
					action={
						<button type="button" onClick={onClick}>
							Retry
						</button>
					}
					data-testid="empty"
					className="extra"
				>
					Supporting note
				</LayerCard.Empty>
			</LayerCard>,
		);
		const empty = screen.getByTestId("empty");
		expect(empty).toHaveClass("p-basalt-card", "extra");
		expect(empty.parentElement?.className).not.toContain("p-basalt-card");
		expect(screen.getByText("No activity")).toBeInTheDocument();
		expect(screen.getByText("New events will appear here.")).toBeInTheDocument();
		expect(screen.getByText("Supporting note")).toBeInTheDocument();
		expect(screen.getByLabelText("Inbox")).toBeInTheDocument();

		const btn = screen.getByRole("button", { name: "Retry" });
		fireEvent.click(btn);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("forwards class, id, data attributes, and ref", () => {
		const ref = createRef<HTMLDivElement>();
		render(
			<LayerCard ref={ref} className="extra" id="card" data-kind="card">
				Body
			</LayerCard>,
		);
		const root = screen.getByText("Body");
		expect(root).toHaveAttribute("id", "card");
		expect(root).toHaveAttribute("data-kind", "card");
		expect(root).toHaveAttribute("data-basalt-surface");
		expect(root.className).toContain("extra");
		expect(ref.current).toBe(root);
	});

	it("merges card surface and shadow onto a child element with asChild", () => {
		render(
			<LayerCard asChild className="hover:bg-basalt-hover/60">
				<a href="/projects/1">Project tile</a>
			</LayerCard>,
		);
		const link = screen.getByRole("link", { name: "Project tile" });
		expect(link).toHaveAttribute("href", "/projects/1");
		expect(link).toHaveAttribute("data-basalt-surface");
		expect(link).toHaveClass(
			"ring-1",
			"ring-basalt-border/80",
			"shadow-basalt-card",
			"p-basalt-card",
		);
	});

	it("renders Title and Description slots with ref and asChild, and drops Primary/Secondary aliases", () => {
		const titleRef = createRef<HTMLHeadingElement>();
		const descRef = createRef<HTMLParagraphElement>();
		render(
			<LayerCard>
				<LayerCard.Header>
					<div>
						<LayerCard.Title ref={titleRef}>Overview</LayerCard.Title>
						<LayerCard.Description ref={descRef}>Summary copy</LayerCard.Description>
					</div>
				</LayerCard.Header>
				<LayerCard.Header>
					<LayerCard.Title asChild>
						<h2>Custom heading</h2>
					</LayerCard.Title>
				</LayerCard.Header>
			</LayerCard>,
		);
		expect(titleRef.current?.tagName).toBe("H3");
		expect(titleRef.current).toHaveAttribute("data-slot", "card-title");
		expect(titleRef.current).toHaveClass("text-basalt-lg", "font-semibold");
		expect(descRef.current?.tagName).toBe("P");
		expect(descRef.current).toHaveAttribute("data-slot", "card-description");
		expect(descRef.current).toHaveClass("text-basalt-sm", "text-basalt-muted-foreground");
		const h2 = screen.getByRole("heading", { level: 2, name: "Custom heading" });
		expect(h2).toHaveAttribute("data-slot", "card-title");
		expect("Primary" in LayerCard).toBe(false);
		expect("Secondary" in LayerCard).toBe(false);
	});
});
