import { TooltipProvider } from "@nocoo/basalt/components/tooltip";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AccentPicker } from "@/components/AccentPicker";
import { SitePaletteProvider, useSitePalette } from "@/components/SitePaletteProvider";

describe("AccentPicker and SitePaletteProvider", () => {
	afterEach(() => {
		window.localStorage.removeItem("basalt-accent");
		document.getElementById("basalt-accent-preload")?.remove();
	});

	it("shows the active swatch label, preset tooltips/titles, and coarse-pointer grid spacing", async () => {
		render(
			<SitePaletteProvider>
				<TooltipProvider>
					<AccentPicker />
				</TooltipProvider>
			</SitePaletteProvider>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Theme Palette" }));
		const pink = await screen.findByRole("button", { name: "Pink" });
		const activeLabel = document.querySelector("[data-active-accent-label]");
		expect(activeLabel).toHaveTextContent("Blue");

		expect(pink).toHaveAttribute("title", "Pink");
		expect(pink.className).toContain("[@media(pointer:coarse)]:size-basalt-touch");
		expect(pink.parentElement?.className).toContain("[@media(pointer:coarse)]:grid-cols-4");
		expect(pink.parentElement?.className).toContain("[@media(pointer:coarse)]:gap-basalt-space-lg");

		fireEvent.click(pink);
		await waitFor(() => expect(activeLabel).toHaveTextContent("Pink"));
		expect(pink).toHaveAttribute("aria-pressed", "true");
	});

	it("memoizes SitePaletteProvider context value across parent rerenders and clears pre-paint style", () => {
		const preload = document.createElement("style");
		preload.id = "basalt-accent-preload";
		document.head.appendChild(preload);

		const seen: Array<ReturnType<typeof useSitePalette>> = [];
		function Probe() {
			seen.push(useSitePalette());
			return null;
		}

		const { rerender } = render(
			<SitePaletteProvider>
				<Probe />
			</SitePaletteProvider>,
		);
		expect(document.getElementById("basalt-accent-preload")).toBeNull();

		rerender(
			<SitePaletteProvider>
				<Probe />
			</SitePaletteProvider>,
		);
		expect(seen).toHaveLength(2);
		expect(seen[0]).toBe(seen[1]);
	});
});
