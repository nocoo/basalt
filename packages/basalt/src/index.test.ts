import { describe, expect, it } from "vitest";
import * as root from "./index";
import { Badge, Button, Meter, Toaster, toast } from "./index";

const unapprovedRootNames = [
	"AppHeader",
	"AppMain",
	"AppShell",
	"AppSkipLink",
	"LoadingScreen",
	"LoginBadge",
	"LoginProviderButton",
	"LoginScreen",
	"PageHeader",
	"SectionRule",
	"LineChart",
	"BarChart",
	"AreaChart",
	"DonutChart",
	"Sparkline",
	"Gauge",
	"ChartPalette",
	"DataTable",
	"ResourceList",
] as const;

describe("root barrel", () => {
	it("exports stable controls including Toaster", () => {
		expect(Button).toBeTruthy();
		expect(Badge).toBeTruthy();
		expect(Meter).toBeTruthy();
		expect(toast).toBeTypeOf("function");
		expect(Toaster).toBeTruthy();
		expect(root.ThemeProvider).toBeTruthy();
		expect(root.ThemeToggle).toBeTruthy();
		expect(root.SidebarBrand).toBeTruthy();
		expect(root.SidebarDrawer).toBeTruthy();
		expect(root.SidebarToggle).toBeTruthy();
		expect(root.LinkProvider).toBeTruthy();
		expect(root.ScrollArea).toBeTruthy();
		expect(root.SegmentControl).toBeTruthy();
		expect(root.StatCard).toBeTruthy();
		expect(root.StatGrid).toBeTruthy();
		expect(root.ConfirmDialog).toBeTruthy();
		expect(root.useConfirm).toBeTypeOf("function");
		expect(root.TablePager).toBeTruthy();
		expect(root.Text).toBeTruthy();
		expect(root.Field).toBeTruthy();
	});

	it("omits unapproved layout names from the frozen root surface", () => {
		for (const name of unapprovedRootNames) {
			expect(root).not.toHaveProperty(name);
		}
	});
});
