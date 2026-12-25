import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Locator, Page } from "playwright";
import { CATALOG_CATEGORIES, catalogCategoryPath } from "../src/pages/ui/catalog-categories";
import { setShowcaseTheme } from "./showcase-theme";

async function assertPlots(container: Locator) {
	const plots = container.locator('svg.recharts-surface, svg[role="img"]');
	await plots.first().waitFor({ state: "attached" });
	const sizes = await plots.evaluateAll((nodes) =>
		nodes.map((node) => {
			const box = node.getBoundingClientRect();
			return { width: box.width, height: box.height };
		}),
	);
	assert.ok(sizes.length > 0, "the loaded composition must render real charts");
	for (const size of sizes) assert.ok(size.width > 0 && size.height > 0, JSON.stringify(size));
}

async function assertDarkCardRings(page: Page, baseUrl: string) {
	await page.goto(`${baseUrl}/ui/layer-card`);
	await page.locator('[data-status="ready"]').waitFor();
	await setShowcaseTheme(page, true);
	const css = readFileSync("packages/basalt/src/styles/standalone.css", "utf8");
	const card = page
		.locator('[data-scenario="layer-card-surface-style-card"] [data-basalt-surface]')
		.last();
	await card.waitFor();
	const catalog = await card.evaluate((node) => {
		const outlined = node.cloneNode(true) as HTMLElement;
		outlined.dataset.reviewOutlined = "";
		outlined.classList.add("ring-basalt-border");
		node.after(outlined);
		return {
			normal: getComputedStyle(node).boxShadow,
			outlined: getComputedStyle(outlined).boxShadow,
			normalHtml: node.outerHTML,
			outlinedHtml: outlined.outerHTML,
		};
	});
	assert.notEqual(catalog.normal, "none", "dark catalog card ring must remain valid");
	assert.notEqual(catalog.outlined, "none", "dark catalog outlined card ring must remain valid");
	const standalone = await page.context().newPage();
	try {
		await standalone.setContent(
			`<!doctype html><html class="dark"><head><style>${css}</style></head><body>${catalog.normalHtml}${catalog.outlinedHtml}</body></html>`,
		);
		const shadows = await standalone
			.locator("[data-basalt-surface]")
			.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).boxShadow));
		assert.equal(shadows.length, 2, JSON.stringify(shadows));
		assert.ok(
			shadows.every((shadow) => shadow !== "none"),
			JSON.stringify(shadows),
		);
	} finally {
		await standalone.close();
	}
}

async function assertMeterShowcase(page: Page, baseUrl: string, dark: boolean) {
	await page.goto(`${baseUrl}/ui/meter`);
	await page.locator('[data-status="ready"]').waitFor();
	await setShowcaseTheme(page, dark);
	const css = readFileSync("packages/basalt/src/styles/standalone.css", "utf8");
	const metrics = await page.evaluate(() => {
		const basic = document.querySelector('[data-scenario="meter-basic-meter"]');
		const label = basic?.querySelector<HTMLElement>('[data-slot="meter-label"]');
		const value = basic?.querySelector<HTMLElement>('[data-slot="meter-value"]');
		const track = basic?.querySelector<HTMLElement>("[data-basalt-meter]");
		const indicator = basic?.querySelector<HTMLElement>('[data-slot="meter-indicator"]');
		const sizes = Array.from(
			document.querySelectorAll<HTMLElement>('[data-scenario="meter-sizes"] [data-basalt-meter]'),
		).map((node) => Math.round(node.getBoundingClientRect().height));
		const segmented = document.querySelector(
			'[data-scenario="meter-segmented"] [data-basalt-meter]',
		);
		const cells = Array.from(
			segmented?.querySelectorAll<HTMLElement>('[data-slot="meter-cell"]') ?? [],
		);
		const filledColors = Array.from(
			new Set(
				cells
					.filter((cell) => cell.dataset.filled === "true")
					.map((cell) => getComputedStyle(cell).backgroundColor),
			),
		);
		if (!basic || !label || !value || !track || !indicator) {
			throw new Error("Missing meter showcase nodes");
		}
		const labelBox = label.getBoundingClientRect();
		const valueBox = value.getBoundingClientRect();
		const trackBox = track.getBoundingClientRect();
		return {
			labelLeftDiff: Math.abs(labelBox.left - trackBox.left),
			valueRightDiff: Math.abs(valueBox.right - trackBox.right),
			trackShadow: getComputedStyle(track).boxShadow,
			transitionDuration: getComputedStyle(indicator).transitionDuration,
			sizes,
			cellCount: cells.length,
			filledColors,
			indicatorHtml: basic.querySelector("[data-example-preview]")?.innerHTML ?? "",
		};
	});
	assert.ok(metrics.labelLeftDiff <= 1, JSON.stringify(metrics));
	assert.ok(metrics.valueRightDiff <= 1, JSON.stringify(metrics));
	assert.notEqual(metrics.trackShadow, "none");
	assert.equal(metrics.transitionDuration, "0s", "reduced motion must stop meter bar transition");
	assert.deepEqual(metrics.sizes, [6, 8, 12]);
	assert.equal(metrics.cellCount, 20);
	assert.equal(metrics.filledColors.length, 1, JSON.stringify(metrics.filledColors));
	assert.notEqual(metrics.filledColors[0], "rgba(0, 0, 0, 0)");

	const standalone = await page.context().newPage();
	try {
		await standalone.emulateMedia({ reducedMotion: "reduce" });
		await standalone.setContent(
			`<!doctype html><html class="${dark ? "dark" : ""}"><head><style>${css}</style></head><body>${metrics.indicatorHtml}</body></html>`,
		);
		const standaloneMetrics = await standalone.evaluate(() => {
			const track = document.querySelector<HTMLElement>("[data-basalt-meter]");
			const indicator = document.querySelector<HTMLElement>('[data-slot="meter-indicator"]');
			if (!track || !indicator) throw new Error("Missing standalone meter nodes");
			return {
				trackShadow: getComputedStyle(track).boxShadow,
				transitionDuration: getComputedStyle(indicator).transitionDuration,
			};
		});
		assert.notEqual(standaloneMetrics.trackShadow, "none");
		assert.equal(standaloneMetrics.transitionDuration, "0s");
	} finally {
		await standalone.close();
	}
}

async function assertDocumentInsets(page: Page, baseUrl: string, dark: boolean) {
	const css = readFileSync("packages/basalt/src/styles/standalone.css", "utf8");
	for (const slug of ["tag-badge", "button"]) {
		await page.goto(`${baseUrl}/ui/${slug}`);
		await setShowcaseTheme(page, dark);
		const hero = page.locator("[data-hero-scenario]");
		await hero.waitFor();
		const disclosure = hero.getByRole("button", { name: "View example code" });
		if (slug === "tag-badge") {
			assert.equal(await disclosure.getAttribute("aria-expanded"), "false");
			await disclosure.focus();
			await page.keyboard.press("Enter");
			await hero.getByRole("region", { name: "Code" }).waitFor();
		}
		for (const rootSize of [16, 20]) {
			await page.evaluate(
				(size) => (document.documentElement.style.fontSize = `${size}px`),
				rootSize,
			);
			const nav = page.locator('nav[aria-label="On this page"]:visible');
			assert.equal(
				await nav.evaluate((node) => {
					if (!node.parentElement) throw new Error("Missing navigation body");
					return getComputedStyle(node.parentElement).padding;
				}),
				`${rootSize}px`,
			);
			const measure = (container: Locator) =>
				container.evaluate((node) => {
					const preview = node.querySelector("[data-example-preview]");
					const trigger = node.querySelector('[data-slot="card-header"]');
					const code = node.querySelector("[data-basalt-code]");
					const header = code?.querySelector('[data-slot="code-header"]');
					const text = code?.querySelector("code");
					if (!preview || !code || !header || !text) throw new Error("Missing example boundaries");
					return {
						preview: getComputedStyle(preview).paddingLeft,
						trigger: trigger ? getComputedStyle(trigger).padding : null,
						header: getComputedStyle(header).padding,
						code: getComputedStyle(code).padding,
						text: getComputedStyle(text).paddingLeft,
						frame: [getComputedStyle(code).borderLeftWidth, getComputedStyle(code).borderRadius],
						triggerInset: trigger
							? trigger.getBoundingClientRect().left +
								Number.parseFloat(getComputedStyle(trigger).paddingLeft)
							: null,
						textInset:
							text.getBoundingClientRect().left +
							Number.parseFloat(getComputedStyle(text).paddingLeft),
					};
				});
			const geometry = await measure(hero);
			assert.equal(geometry.preview, `${rootSize}px`);
			assert.equal(geometry.text, `${rootSize}px`);
			assert.equal(geometry.header, `${rootSize * 0.75}px ${rootSize}px`);
			assert.equal(geometry.code, "0px");
			assert.deepEqual(geometry.frame, ["0px", "0px"]);
			if (slug === "tag-badge") {
				assert.equal(geometry.trigger, geometry.header);
				assert.ok(Math.abs((geometry.triggerInset ?? 0) - geometry.textInset) < 1);
			}
			const markup = await hero.evaluate((node) => node.innerHTML);
			const standalone = await page.context().newPage();
			try {
				await standalone.setContent(
					`<html class="${dark ? "dark" : ""}" style="font-size:${rootSize}px"><head><style>${css}</style></head><body><div data-test-doc>${markup}</div></body></html>`,
				);
				const isolated = await measure(standalone.locator("[data-test-doc]"));
				assert.deepEqual(
					{ ...isolated, triggerInset: null, textInset: null },
					{ ...geometry, triggerInset: null, textInset: null },
				);
			} finally {
				await standalone.close();
			}
		}
		await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
		if (slug === "tag-badge") {
			await disclosure.focus();
			await page.keyboard.press("Space");
			await hero.getByRole("region", { name: "Code" }).waitFor({ state: "hidden" });
			assert.equal(await disclosure.getAttribute("aria-expanded"), "false");
		}
	}
}

/** Full compositions, including the transitions users copy into applications. */
export async function assertLibraryShowcases(
	page: Page,
	baseUrl: string,
	combos: Array<{ width: 390 | 1280; dark: boolean }> = [
		{ width: 390, dark: false },
		{ width: 390, dark: true },
		{ width: 1280, dark: false },
		{ width: 1280, dark: true },
	],
) {
	const cases: string[] = [];
	for (const { width, dark } of combos) {
		await page.setViewportSize({ width, height: 1000 });
		await page.emulateMedia({ reducedMotion: "reduce", colorScheme: dark ? "dark" : "light" });
		for (const category of CATALOG_CATEGORIES) {
			await page.goto(`${baseUrl}${catalogCategoryPath(category.id)}`);
			const overview = page.locator(`[data-category-overview="${category.id}"]`);
			await overview.waitFor();
			await setShowcaseTheme(page, dark);
			const geometry = await overview.evaluate((node) => {
				const island = node.closest("[data-doc-scroll]");
				const inset = island ? Number.parseFloat(getComputedStyle(island).paddingLeft) : 0;
				return {
					template: node.hasAttribute("data-showcase-page"),
					padding: getComputedStyle(node).paddingLeft,
					offset: island
						? node.getBoundingClientRect().left - island.getBoundingClientRect().left
						: -1,
					inset,
					gap: Number.parseFloat(getComputedStyle(node).rowGap),
				};
			});
			assert.ok(geometry.template, "Overview must use the shared page template");
			assert.equal(geometry.padding, "0px", "ContentIsland owns the page inset");
			assert.equal(geometry.inset, width < 768 ? 16 : width < 1024 ? 24 : 32);
			assert.equal(
				geometry.gap,
				width < 768 ? 16 : 24,
				"Page sections use the shared responsive layout tier",
			);
			assert.ok(Math.abs(geometry.offset - geometry.inset) <= 1, JSON.stringify(geometry));
			if (category.id === "card" || category.id === "layout") {
				const preview = overview.locator(`[data-spacing-preview="${category.id}"]`);
				for (const [name, pixels] of [
					["Small - 12px / .75rem", 12],
					["Medium - 16px / 1rem", 16],
					["Large - 24px / 1.5rem", 24],
					["Extra large - 32px / 2rem", 32],
				] as const) {
					await overview.getByRole("combobox", { name: "Spacing tier" }).click();
					await page.getByRole("option", { name, exact: true }).click();
					const computed = await preview.evaluate(
						(node, card) =>
							Number.parseFloat(
								card ? getComputedStyle(node).paddingLeft : getComputedStyle(node).gap,
							),
						category.id === "card",
					);
					assert.equal(computed, pixels, `${category.id}: ${name}`);
				}
			}
			assert.equal(
				await overview.getByRole("heading", { name: "Best practices", exact: true }).count(),
				1,
			);
			assert.equal(
				await overview.getByRole("link", { name: "Design contract", exact: true }).count(),
				1,
			);
			assert.ok(
				await page
					.locator("[data-doc-scroll]")
					.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
				`${width}/${category.id}: overview overflow`,
			);
		}
		if (width === 390)
			await page.getByRole("button", { name: "Open navigation menu", exact: true }).click();
		assert.equal(
			await page.locator('[data-slot="sidebar-group"] a', { hasText: /^Overview$/ }).count(),
			0,
		);
		const actionsGroupToggle = page
			.locator('[data-slot="sidebar-group"] button[aria-expanded="false"]', { hasText: /^Actions/ })
			.first();
		if ((await actionsGroupToggle.count()) > 0) await actionsGroupToggle.click();
		const buttonLink = page.locator('[data-catalog-slug="button"]:visible').first();
		await buttonLink.focus();
		await page.keyboard.press("Enter");
		await page.waitForURL("**/ui/button");
		await page.locator('[data-status="ready"]').waitFor();
		if (width === 390) await page.getByRole("dialog").waitFor({ state: "hidden" });
		else assert.equal(await buttonLink.getAttribute("aria-current"), "page");

		await page.goto(`${baseUrl}/ui`);
		const actionOverview = page.getByRole("link", { name: "Actions overview", exact: true });
		await actionOverview.focus();
		await page.keyboard.press("Enter");
		await page.waitForURL(`**${catalogCategoryPath("action")}`);
		await page.locator('[data-category-overview="action"]').waitFor();
		await assertDocumentInsets(page, baseUrl, dark);
		if (width === 1280) await assertMeterShowcase(page, baseUrl, dark);
		if (dark && width === 1280) await assertDarkCardRings(page, baseUrl);
		await page.goto(`${baseUrl}/ui/skeleton`);
		await page.locator('[data-status="ready"]').waitFor();
		await setShowcaseTheme(page, dark);
		for (const [key, button] of [
			["dashboard", "Show loaded dashboard"],
			["resource-list", "Show loaded list"],
			["resource-detail", "Show loaded detail"],
		]) {
			const scenario = page.locator(`[data-scenario="skeleton-${key}"]`);
			const busy = scenario.locator("[aria-busy]");
			const before = await busy.boundingBox();
			assert.ok(before && before.width > 0 && before.height > 0);
			assert.equal(
				await scenario.getByRole("status").count(),
				1,
				"one loading announcement per composition",
			);
			const animations = await scenario
				.locator(".animate-basalt-shimmer")
				.evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).animationName));
			assert.ok(
				animations.length > 0 && animations.every((name) => name === "none"),
				"reduced motion must stop skeleton shimmer",
			);
			await scenario.getByRole("button", { name: button }).click();
			assert.equal(await busy.getAttribute("aria-busy"), "false");
			const after = await busy.boundingBox();
			assert.ok(
				after && Math.abs(after.height - before.height) <= 1,
				`${key} loading/content height shifted: ${before.height} -> ${after?.height}`,
			);
			if (key === "dashboard") await assertPlots(scenario);
			const code = scenario.getByRole("button", { name: "View example code" });
			assert.equal(
				await code.getAttribute("aria-expanded"),
				"false",
				"complex source starts collapsed",
			);
		}
		await page.goto(`${baseUrl}/ui/chart`);
		await page.locator('[data-status="ready"]').waitFor();
		await setShowcaseTheme(page, dark);
		const compact = page.locator("[data-hero-scenario]");
		await assertPlots(compact);
		assert.ok((await compact.locator(".recharts-rectangle").count()) > 0);
		await page.goto(`${baseUrl}/tables`);
		const pipeline = page.locator('[data-table-showcase="pipeline"]');
		await assertPlots(pipeline);
		assert.equal(await pipeline.locator("[data-basalt-meter]").count(), 12);
		const overflow = await page
			.locator("[data-doc-scroll]")
			.evaluate((node) => node.scrollWidth - node.clientWidth);
		assert.ok(overflow <= 1, "chart summaries must stay inside the table scroll boundary");
		for (const slug of ["data-table", "table"]) {
			await page.goto(`${baseUrl}/ui/${slug}`);
			const demo = page.locator("[data-hero-scenario] [data-demo]");
			await demo.waitFor();
			await setShowcaseTheme(page, dark);
			const devices = slug === "data-table";
			const table = demo.getByRole("table");
			await page.waitForFunction(
				() =>
					document.querySelector("[data-hero-scenario] table")?.getAttribute("aria-busy") !==
					"true",
			);
			assert.equal(await table.locator("tbody tr").count(), 4);
			await assertPlots(demo);
			const header = demo.getByRole("button", {
				name: devices ? "Activity / hour" : "Monthly cost",
				exact: true,
			});
			await header.focus();
			await page.keyboard.press("Enter");
			await page.waitForFunction(
				() =>
					document.querySelector("[data-hero-scenario] table")?.getAttribute("aria-busy") !==
					"true",
			);
			assert.ok(
				["ascending", "descending"].includes(
					(await header.locator("..").getAttribute("aria-sort")) ?? "",
				),
			);
			const query = demo.getByRole("textbox", {
				name: devices ? "Search devices" : "Search care plans",
			});
			await query.fill("no-such-resource");
			await demo.getByRole("button", { name: "Reset filters" }).waitFor();
			await demo.getByRole("button", { name: "Reset filters" }).click();
			await page.waitForFunction(
				() =>
					document.querySelector("[data-hero-scenario] table")?.getAttribute("aria-busy") !==
					"true",
			);
			await demo.getByRole("button", { name: "Error", exact: true }).click();
			await demo.getByRole("alert").waitFor();
			await demo.getByRole("button", { name: "Try again", exact: true }).click();
			await demo.getByRole("alert").waitFor({ state: "detached" });
			await page.waitForFunction(() => {
				const t = document.querySelector("[data-hero-scenario] table");
				return (
					t?.getAttribute("aria-busy") !== "true" && t?.querySelectorAll("tbody tr").length === 4
				);
			});
			const firstRowBefore = await table.locator("tbody tr").first().textContent();
			await table.getByRole("checkbox").first().check();
			await demo.getByRole("button", { name: "Next page", exact: true }).click();
			await page.waitForFunction(
				({ expectedCount, prevText }) => {
					const t = document.querySelector("[data-hero-scenario] table");
					if (!t || t.getAttribute("aria-busy") === "true") return false;
					const rows = t.querySelectorAll("tbody tr");
					return rows.length === expectedCount && rows[0]?.textContent !== prevText;
				},
				{ expectedCount: devices ? 4 : 2, prevText: firstRowBefore },
			);
			assert.equal(await table.locator("tbody tr").count(), devices ? 4 : 2);
			await demo
				.getByRole("button", {
					name: devices ? "Resume selected" : "Prepare review",
					exact: true,
				})
				.click();
			await demo
				.getByText(devices ? "1 devices resumed" : "Review prepared for 1 care plans", {
					exact: true,
				})
				.waitFor();
			const bounds = await demo.boundingBox();
			assert.ok(
				bounds && bounds.width < width && bounds.width > (width === 390 ? 250 : 600),
				`Unexpected table width at ${width}px: ${bounds?.width}`,
			);
		}
		cases.push(`${width}/${dark ? "dark" : "light"}`);
	}
	return {
		cases,
		skeletonCompositions: 3,
		richTables: 2,
		compactCharts: true,
		transitions: true,
		keyboardSort: true,
		reducedMotion: true,
	};
}
