import assert from "node:assert/strict";
import type { Page } from "playwright";
import { LANDING_HEADING } from "../src/lib/landing";
import { SITE, SITE_ORIGIN } from "../src/lib/site";
import { assertFocusPaint } from "./showcase-focus";
import { setShowcaseTheme } from "./showcase-theme";

const LANDING_ICON_LINKS = ".landing-header-actions .landing-icon-link";

async function assertLandingBounds(page: Page, width: number) {
	const bounds = await page.locator(".landing-main").boundingBox();
	assert.ok(bounds && bounds.x === 0 && bounds.width === width, JSON.stringify(bounds));
	const documentSize = await page.evaluate(() => ({
		width: document.documentElement.scrollWidth,
		height: document.documentElement.scrollHeight,
		viewport: window.innerHeight,
	}));
	assert.equal(documentSize.width, width, "landing must not overflow horizontally");
	assert.ok(documentSize.height > documentSize.viewport, "landing must use document scrolling");
	await page
		.getByRole("navigation", { name: "Related projects", exact: true })
		.scrollIntoViewIfNeeded();
	assert.ok(await page.evaluate(() => window.scrollY > 0), "the footer must be reachable");
}

async function assertDashboardBounds(page: Page, width: number) {
	await page.locator("[data-dashboard-shell] [data-doc-scroll] h1").first().waitFor();
	const bounds = await page.locator("main").boundingBox();
	assert.ok(bounds && Math.abs(bounds.x + bounds.width - width) <= 1, JSON.stringify(bounds));
	assert.ok(bounds.x < (width < 768 ? 1 : 300), "the sidebar must be the only width reservation");
	assert.equal(
		await page.locator("main").evaluate((node) => getComputedStyle(node).maxWidth),
		"none",
	);
	const overflow = await page.evaluate(() => ({
		width: document.documentElement.scrollWidth - window.innerWidth,
		height: document.documentElement.scrollHeight - window.innerHeight,
	}));
	assert.ok(overflow.width <= 1, JSON.stringify(overflow));
	if (width >= 768) {
		assert.ok(overflow.height <= 1, JSON.stringify(overflow));
		const scroll = await page.locator("[data-doc-scroll]").evaluate((node) => {
			node.scrollTop = node.scrollHeight;
			return { top: node.scrollTop, max: node.scrollHeight - node.clientHeight };
		});
		if (scroll.max > 0)
			assert.ok(scroll.top > 0, "dashboard content must scroll within its island");
	}
}

async function assertHeaderActions(
	page: Page,
	selector: string,
	{ square = false, tooltips = true, controlSelector = "button, a[href]" } = {},
) {
	const actions = page.locator(selector);
	assert.equal(await actions.locator('a[href="https://hexly.ai/projects/basalt"]').count(), 1);
	const controls = await actions.locator(controlSelector).all();
	if (square) {
		const boxes = await Promise.all(controls.map((control) => control.boundingBox()));
		const [first] = boxes;
		assert.ok(first, JSON.stringify(boxes));
		for (const box of boxes)
			assert.ok(
				box &&
					Math.abs(box.width - first.width) <= 1 &&
					Math.abs(box.height - first.height) <= 1 &&
					Math.abs(box.width - box.height) <= 1,
				`icon actions must share one square geometry: ${JSON.stringify(boxes)}`,
			);
	}
	for (const control of controls) {
		const before = await control.boundingBox();
		assert.ok(before);
		await control.hover();
		const tooltip = page.locator('[role="tooltip"]:not([data-state="closed"])');
		if (tooltips) {
			await tooltip.waitFor();
			assert.equal(
				await tooltip.evaluate(
					(node) => getComputedStyle(node.closest(".basalt-ui") as HTMLElement).fontSize,
				),
				"12px",
			);
		}
		for (const dx of [0.5, before.width / 2, before.width - 0.5]) {
			for (const dy of [0.5, before.height / 2, before.height - 0.5]) {
				const x = before.x + dx;
				const y = before.y + dy;
				await page.mouse.move(x, y);
				const hit = await control.evaluate(
					(node, [x, y]) => {
						const target = document.elementFromPoint(x, y) as Element;
						return { cursor: getComputedStyle(target).cursor, inside: node.contains(target) };
					},
					[x, y],
				);
				assert.deepEqual(hit, { cursor: "pointer", inside: true }, "corners must remain clickable");
				assert.deepEqual(await control.boundingBox(), before, "hover must preserve the hit target");
				if (tooltips) assert.ok(await tooltip.isVisible());
			}
		}
	}
	await page.mouse.move(0, 0);
}

/** Covers the original global-CSS regression, route transitions, and crawler-visible output. */
export async function assertLandingShowcase(page: Page, baseUrl: string) {
	const cases: string[] = [];
	for (const width of [320, 390, 768, 1440, 1920]) {
		await page.setViewportSize({ width, height: 900 });
		for (const visitorDark of [false, true]) {
			await page.goto(baseUrl);
			await page.locator(LANDING_ICON_LINKS).first().waitFor();
			await setShowcaseTheme(page, visitorDark);
			await page.waitForFunction(() => {
				const img = document.querySelector<HTMLImageElement>(".landing-hero .landing-scene img");
				return (
					img?.complete &&
					img.naturalWidth > 0 &&
					new URL(img.currentSrc).pathname.startsWith("/landing/scene-hero-")
				);
			});
			const surface = await page.locator("[data-landing-page]").evaluate((node) => ({
				mode: node.getAttribute("data-mode"),
				background: getComputedStyle(node).backgroundColor,
				scheme: getComputedStyle(document.documentElement).colorScheme,
			}));
			assert.deepEqual(
				surface,
				{ mode: "dark", background: "rgb(8, 9, 11)", scheme: "dark" },
				`the landing is dark only over a ${visitorDark ? "dark" : "light"} visitor theme`,
			);
			assert.equal(
				await page
					.locator(".landing-nav a")
					.evaluateAll((links) =>
						links.every((link) => (link as HTMLElement).offsetParent !== null),
					),
				true,
				"every header navigation link stays visible",
			);
			await assertFocusPaint(page.locator(LANDING_ICON_LINKS).first(), 16, false);
			await assertFocusPaint(page.locator(".landing-brand-motion").first(), 16, false);
			assert.equal(await page.locator("h1").count(), 1);
			assert.equal((await page.locator("h1").textContent()).replace(/\s+/g, " "), LANDING_HEADING);
			await assertLandingBounds(page, width);
			cases.push(`${width}/${visitorDark ? "dark" : "light"}-visitor`);
		}
	}
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(baseUrl);
	await assertHeaderActions(page, ".landing-header-actions", {
		square: true,
		tooltips: false,
		controlSelector: ".landing-icon-link",
	});
	await page.emulateMedia({ reducedMotion: "no-preference" });
	await page.locator(".landing-brand-artwork").scrollIntoViewIfNeeded();
	await page.waitForFunction(
		() =>
			document.querySelector(".landing-brand-artwork")?.getAttribute("data-motion") === "running",
	);
	// The visible label is the accessible name (WCAG 2.5.3); the group names the tower.
	const motionControls = page.getByRole("group", { name: "Tower motion controls" });
	await motionControls.getByRole("button", { name: "Pause motion", exact: true }).click();
	assert.equal(
		await page
			.locator(".landing-brand-float")
			.evaluate((node) => getComputedStyle(node).animationPlayState),
		"paused",
	);
	await motionControls.getByRole("button", { name: "Resume motion", exact: true }).click();
	await page.emulateMedia({ reducedMotion: "reduce" });
	assert.equal(
		await page
			.locator(".landing-brand-float")
			.evaluate((node) => getComputedStyle(node).animationName),
		"none",
	);
	for (const width of [390, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(baseUrl);
		await page.locator(LANDING_ICON_LINKS).first().waitFor();
		await page.evaluate(() => {
			document.body.dataset.landingSession = "preserved";
		});
		await page.getByRole("link", { name: "Browse components", exact: true }).click();
		await assertDashboardBounds(page, width);
		if (width === 1440) {
			await assertHeaderActions(page, "[data-dashboard-shell] main > header > div:last-child");
		}
		assert.equal(new URL(page.url()).pathname, "/ui");
		assert.equal(
			await page.locator('meta[name="twitter:title"]').getAttribute("content"),
			await page.title(),
		);
		if (width < 768) {
			await page.getByRole("button", { name: "Open navigation menu", exact: true }).click();
		} else {
			const before = await page.locator("main").boundingBox();
			await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
			await page.waitForFunction(
				(beforeWidth) =>
					(document.querySelector("main")?.getBoundingClientRect().width ?? 0) > beforeWidth,
				before?.width ?? width,
			);
			await page.getByRole("button", { name: "Expand sidebar", exact: true }).click();
		}
		const sidebar =
			width < 768 ? page.getByRole("dialog") : page.locator("[data-dashboard-shell] > aside");
		await sidebar.getByRole("link", { name: "Home", exact: true }).click();
		await page.locator(LANDING_ICON_LINKS).first().waitFor();
		assert.equal(
			await page.evaluate(() => document.body.dataset.landingSession),
			"preserved",
			"internal navigation must retain the running app",
		);
		await assertLandingBounds(page, width);
		await page.getByRole("link", { name: "Open dashboard", exact: true }).click();
		await assertDashboardBounds(page, width);
	}

	const browser = page.context().browser();
	assert.ok(browser);
	const context = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 1440, height: 900 },
	});
	try {
		const crawler = await context.newPage();
		for (const path of ["/", "/ui", "/ui/button", "/dashboard"]) {
			const response = await crawler.goto(`${baseUrl}${path}`);
			assert.equal(response?.status(), 200);
			assert.equal(await crawler.locator("h1").count(), 1);
			assert.equal(
				await crawler.locator('link[rel="canonical"]').getAttribute("href"),
				`${SITE_ORIGIN}${path}`,
			);
			assert.equal(
				await crawler.locator('meta[name="twitter:title"]').getAttribute("content"),
				await crawler.title(),
			);
			if (path === "/") {
				await assertLandingBounds(crawler, 1440);
				await crawler.locator(".landing-faq-list details summary").first().click();
				assert.equal(
					await crawler.locator(".landing-faq-list details[open]").count(),
					1,
					"FAQs must work without JS",
				);
				await crawler.locator(".landing-showcase-list details summary").nth(1).click();
				assert.equal(
					await crawler.locator(".landing-showcase-list details[open]").count(),
					1,
					"template disclosures stay exclusive without JS",
				);
			} else {
				assert.notEqual(await crawler.title(), SITE.homeTitle);
				assert.equal(await crawler.locator("[data-crawl-page]").count(), 1);
			}
		}
	} finally {
		await context.close();
	}
	return { cases, navigation: true, scrolling: true, noJavaScript: true, actionGeometry: true };
}
