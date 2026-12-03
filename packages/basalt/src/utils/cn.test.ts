import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
	it("separates tokenized font sizes from colors and merges radius overrides", () => {
		expect(cn("text-basalt-base text-basalt-foreground", "text-basalt-sm")).toBe(
			"text-basalt-foreground text-basalt-sm",
		);
		expect(cn("text-basalt-base text-basalt-muted-foreground", "text-basalt-md")).toBe(
			"text-basalt-muted-foreground text-basalt-md",
		);
		expect(cn("text-basalt-md text-basalt-foreground")).toBe(
			"text-basalt-md text-basalt-foreground",
		);
		expect(cn("rounded-basalt-md", "rounded-basalt-sm")).toBe("rounded-basalt-sm");
	});
	it("merges Basalt spacing with native Tailwind overrides", () => {
		expect(cn("h-basalt-control px-basalt-control-x py-basalt-control-y", "h-12 p-0")).toBe(
			"h-12 p-0",
		);
		expect(cn("p-basalt-space-lg", "p-basalt-card")).toBe("p-basalt-card");
		expect(cn("[&_svg]:size-basalt-icon", "[&_svg]:size-5")).toBe("[&_svg]:size-5");
		expect(cn("bg-basalt-card text-basalt-foreground", "bg-basalt-muted")).toBe(
			"text-basalt-foreground bg-basalt-muted",
		);
	});
	it("merges class names", () => {
		expect(cn("px-basalt-space-lg", "py-basalt-space-sm")).toBe(
			"px-basalt-space-lg py-basalt-space-sm",
		);
	});

	it("drops falsy values", () => {
		expect(cn("px-basalt-space-lg", false, null, undefined, "py-basalt-space-sm")).toBe(
			"px-basalt-space-lg py-basalt-space-sm",
		);
	});

	it("resolves tailwind conflicts", () => {
		expect(cn("px-basalt-space-lg", "px-basalt-space-lg")).toBe("px-basalt-space-lg");
	});

	it("preserves earlier leading-* utilities when followed by font-size tokens without modifiers", () => {
		expect(cn("leading-basalt-tight", "text-basalt-3xl")).toBe(
			"leading-basalt-tight text-basalt-3xl",
		);
		expect(cn("leading-basalt-tight", "text-lg/7")).toBe("text-lg/7");
		expect(cn("leading-basalt-tight", "leading-basalt-relaxed")).toBe("leading-basalt-relaxed");
	});

	it("merges Basalt shadows and ring colors cleanly", () => {
		expect(cn("shadow-basalt-control", "shadow-none")).toBe("shadow-none");
		expect(cn("shadow-basalt-control", "shadow-xs")).toBe("shadow-xs");
		expect(cn("shadow-basalt-card", "shadow-basalt-control")).toBe("shadow-basalt-control");
		expect(cn("ring-1 ring-basalt-border/80", "ring-basalt-border")).toBe(
			"ring-1 ring-basalt-border",
		);
		expect(cn("ring-1 ring-basalt-border", "ring-transparent")).toBe("ring-1 ring-transparent");
	});
});
