import assert from "node:assert/strict";
import type { Page } from "playwright";

async function assertNoIslandChildClipping(page: Page, label: string) {
	await page.locator("[data-basalt-island]").waitFor();
	const clipped = await page.evaluate(() => {
		const island = document.querySelector<HTMLElement>("[data-basalt-island]");
		if (!island) return ["missing [data-basalt-island]"];
		const islandBox = island.getBoundingClientRect();
		const insideHorizontalScroller = (node: HTMLElement) => {
			for (let cur = node.parentElement; cur && cur !== island; cur = cur.parentElement) {
				const style = getComputedStyle(cur);
				if (style.overflowX === "auto" || style.overflowX === "scroll") return true;
				if (
					cur.tagName === "PRE" ||
					cur.tagName === "TABLE" ||
					cur.getAttribute("role") === "region"
				)
					return true;
			}
			return false;
		};
		const violations: string[] = [];
		const candidates = island.querySelectorAll<HTMLElement>(
			"article, section, p, h1, h2, h3, [data-basalt-surface], form, input, button, dl",
		);
		for (const el of candidates) {
			if (el.closest(".sr-only") || el.offsetParent === null) continue;
			if (insideHorizontalScroller(el)) continue;
			const rect = el.getBoundingClientRect();
			if (rect.width === 0 || rect.height === 0) continue;
			if (rect.right > islandBox.right + 1 || rect.left < islandBox.left - 1) {
				violations.push(
					`${el.tagName.toLowerCase()}[${el.getAttribute("data-slot") ?? el.id ?? ""}] (${Math.round(rect.left)}..${Math.round(rect.right)} outside ${Math.round(islandBox.left)}..${Math.round(islandBox.right)})`,
				);
			}
		}
		return violations.slice(0, 8);
	});
	assert.deepEqual(
		clipped,
		[],
		`${label} clipped inside ContentIsland: ${JSON.stringify(clipped)}`,
	);
}

export async function assertMobileLayouts(page: Page, url: string) {
	page.setDefaultTimeout(12_000);
	await page.emulateMedia({ reducedMotion: "reduce" });
	const evidence: string[] = [];
	for (const width of [390, 1280]) {
		await page.setViewportSize({ width, height: 780 });
		await page.goto(`${url}/examples/reader`);
		await page.getByRole("article", { name: "A slower way to see" }).waitFor();
		const geometry = await page.evaluate(() => {
			const shell = document.querySelector<HTMLElement>("[data-basalt-shell]");
			const main = document.querySelector<HTMLElement>("[data-basalt-main]");
			const island = document.querySelector<HTMLElement>("[data-basalt-island]");
			if (!shell || !main || !island) throw new Error("Missing shell regions");
			return {
				rootScrolls: document.documentElement.scrollHeight > innerHeight + 1,
				mainOverflow: getComputedStyle(main).overflowY,
				islandOverflow: getComputedStyle(island).overflowY,
				islandPadding: getComputedStyle(island).paddingLeft,
				shellHeight: shell.getBoundingClientRect().height,
				bodyWidth: document.documentElement.scrollWidth,
			};
		});
		assert.equal(geometry.rootScrolls, width < 768);
		assert.equal(geometry.mainOverflow, width < 768 ? "visible" : "hidden");
		assert.equal(geometry.islandOverflow, width < 768 ? "visible" : "auto");
		assert.equal(geometry.bodyWidth, width);
		if (width < 768) {
			assert.equal(geometry.islandPadding, "0px");
			await assertNoIslandChildClipping(page, `${width}px /examples/reader`);
		} else assert.equal(geometry.shellHeight, 780);
		await page.evaluate(() => {
			if (innerWidth < 768) window.scrollTo(0, 900);
			else {
				const island = document.querySelector("[data-basalt-island]");
				if (!island) throw new Error("Missing island");
				island.scrollTop = 900;
			}
		});
		const header = page.locator("[data-basalt-header]");
		await page.waitForFunction(
			() =>
				(document.querySelector("[data-basalt-header]")?.getBoundingClientRect().top ?? -999) < 40,
		);
		const bounds = await header.boundingBox();
		assert.ok(bounds && bounds.y >= 0 && bounds.height === 48, JSON.stringify(bounds));
		for (const name of ["Back to layouts", "Reading preferences", "Reading actions"]) {
			const box = await page
				.getByRole(name === "Back to layouts" ? "link" : "button", { name })
				.boundingBox();
			assert.ok(box && box.width >= 34 && box.height >= 34, `${name}: ${JSON.stringify(box)}`);
		}
		await page.getByRole("button", { name: "Reading preferences" }).click();
		await page.getByRole("button", { name: "Larger text" }).click();
		await page.keyboard.press("Escape");
		await page.waitForFunction(
			() => document.activeElement?.getAttribute("aria-label") === "Reading preferences",
		);
		await page.getByRole("button", { name: "Reading actions" }).click();
		await page.getByRole("menuitem", { name: "Bookmark", exact: true }).click();
		await page.getByRole("status").filter({ hasText: "Bookmarked locally" }).waitFor();
		await page.locator("[data-reader-end]").scrollIntoViewIfNeeded();
		assert.ok(await page.locator("[data-reader-end]").isVisible());
		if (width < 768) {
			await page.evaluate(() => {
				document
					.querySelector<HTMLElement>("[data-basalt-shell]")
					?.style.setProperty("--basalt-safe-top", "24px");
				window.scrollTo(0, 1000);
			});
			await page.waitForFunction(
				() =>
					Math.abs(
						(document.querySelector("[data-basalt-header]")?.getBoundingClientRect().top ?? -999) -
							24,
					) < 1,
			);
			assert.equal(
				await header.evaluate((node) => getComputedStyle(node, "::before").height),
				"24px",
			);
		}

		await page.evaluate(() => {
			const shell = document.querySelector<HTMLElement>("[data-basalt-shell]");
			const article = document.querySelector("article");
			if (!shell || !article) throw new Error("Missing reader");
			shell.style.removeProperty("--basalt-safe-top");
			article.replaceChildren(document.createTextNode("A short note."));
			window.scrollTo(0, 0);
		});
		const shortSurface = await page.locator("[data-basalt-island]").boundingBox();
		const outerInset = width < 768 ? 0 : 12;
		assert.ok(
			shortSurface && Math.abs(shortSurface.y - outerInset) < 2,
			`Island top must align to ${outerInset}px: ${JSON.stringify({ width, shortSurface })}`,
		);
		assert.ok(
			shortSurface && Math.abs(shortSurface.y + shortSurface.height - (780 - outerInset)) < 2,
			`Short content fills the remaining viewport: ${JSON.stringify({ width, shortSurface })}`,
		);
		if (width < 768) {
			await page.setViewportSize({ width: 768, height: 780 });
			assert.equal(
				await page
					.locator("[data-basalt-main]")
					.evaluate((node) => getComputedStyle(node).overflowY),
				"hidden",
			);
			await page.setViewportSize({ width: 767, height: 780 });
			assert.equal(
				await page
					.locator("[data-basalt-main]")
					.evaluate((node) => getComputedStyle(node).overflowY),
				"visible",
			);
			await page.setViewportSize({ width, height: 780 });
		}
		await page.goto(`${url}/examples/list-detail`);
		await page.getByRole("button", { name: "Field note 12", exact: true }).click();
		const detail = page.getByRole("region", { name: "Selected note" });
		if (width < 768) {
			await page.waitForFunction(
				() => document.activeElement?.getAttribute("aria-label") === "Selected note",
			);
			assert.equal(await page.getByRole("region", { name: "Notes" }).count(), 0);
			await page.locator("[data-detail-end]").scrollIntoViewIfNeeded();
			assert.ok(await page.evaluate(() => scrollY > 0));
			await page.getByRole("button", { name: "Back to notes" }).click();
			await page.waitForFunction(() => document.activeElement?.textContent === "Field note 12");
		} else {
			assert.equal(await detail.evaluate((node) => getComputedStyle(node).overflowY), "auto");
			await detail.evaluate((node) => {
				node.scrollTop = 500;
			});
			assert.ok(await detail.evaluate((node) => node.scrollTop > 0));
			assert.equal(await page.evaluate(() => scrollY), 0);
		}

		await page.goto(`${url}/examples/workspace`);
		if (width < 768) await assertNoIslandChildClipping(page, `${width}px /examples/workspace`);
		await page.getByLabel("Final note", { exact: true }).fill("Keyboard reachable");
		await page.getByRole("button", { name: "Save preferences" }).click();
		await page.getByRole("status").filter({ hasText: "Preferences saved locally." }).waitFor();
		const trigger = page.getByRole("button", { name: "Open navigation" });
		await trigger.click();
		const dialog = page.getByRole("dialog", { name: "Workspace navigation" });
		await dialog.waitFor();
		assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
		const navGeometry = await dialog.evaluate((node) => {
			const sidebar = node.querySelector("[data-basalt-sidebar]");
			if (!sidebar) throw new Error("Missing navigation sidebar");
			return {
				sidebar: sidebar.getBoundingClientRect().height,
				sheet: node.getBoundingClientRect().height,
			};
		});
		assert.ok(navGeometry.sidebar <= navGeometry.sheet + 1);
		await page.keyboard.press("Escape");
		await dialog.waitFor({ state: "hidden" });
		await page.waitForFunction(
			() => document.activeElement?.getAttribute("aria-label") === "Open navigation",
		);
		assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
		await page.getByRole("button", { name: "workspace", exact: true }).click();
		assert.equal(
			await page.locator("[data-basalt-main]").evaluate((node) => getComputedStyle(node).overflowY),
			"hidden",
		);
		await page.getByRole("button", { name: "document", exact: true }).click();
		assert.equal(
			await page.locator("[data-basalt-main]").evaluate((node) => getComputedStyle(node).overflowY),
			"visible",
		);
		if (width >= 768) {
			await page.locator("[data-basalt-shell]").evaluate((node) => {
				(node as HTMLElement).style.setProperty("--basalt-safe-top", "24px");
				window.scrollTo(0, 400);
			});
			await page.waitForFunction(
				() =>
					Math.abs(
						(document.querySelector('[aria-label="Desktop workspace"]')?.getBoundingClientRect()
							.top ?? -999) - 24,
					) < 1,
			);
			const rail = await page
				.getByRole("complementary", { name: "Desktop workspace" })
				.boundingBox();
			assert.ok(rail && rail.y === 24 && rail.height === 756);
		}
		await page.setViewportSize({ width, height: 460 });
		await page.getByLabel("Final note", { exact: true }).focus();
		await page.getByLabel("Final note", { exact: true }).scrollIntoViewIfNeeded();
		const fieldBox = await page.getByLabel("Final note", { exact: true }).boundingBox();
		assert.ok(fieldBox && fieldBox.y >= 0 && fieldBox.y + fieldBox.height <= 460);
		evidence.push(`${width}px: root/panes, sticky, safe-top, actions, focus, modal, form`);
	}

	// Catalog shell & landscape SidebarDrawer + inset margin + sticky L0 header
	await page.setViewportSize({ width: 390, height: 780 });
	await page.goto(`${url}/ui/button`);
	await page.locator("[data-doc-scroll]").waitFor();
	const catalogPortrait = await page.evaluate(() => {
		const header = document.querySelector<HTMLElement>("[data-basalt-header]");
		const island = document.querySelector<HTMLElement>("[data-basalt-island]");
		const shell = document.querySelector<HTMLElement>("[data-basalt-shell]");
		if (!header || !island || !shell) throw new Error("Missing catalog shell regions");
		window.scrollTo(0, 600);
		const islandBox = island.getBoundingClientRect();
		const headerBox = header.getBoundingClientRect();
		return {
			islandLeft: Math.round(islandBox.left),
			islandRightGap: Math.round(innerWidth - islandBox.right),
			headerTop: Math.round(headerBox.top),
			headerBg: getComputedStyle(header).backgroundColor,
			shellBg: getComputedStyle(shell).backgroundColor,
			islandOverflowX: getComputedStyle(island).overflowX,
		};
	});
	assert.equal(catalogPortrait.islandLeft, 8, JSON.stringify(catalogPortrait));
	assert.equal(catalogPortrait.islandRightGap, 8, JSON.stringify(catalogPortrait));
	assert.ok(catalogPortrait.headerTop >= 0, JSON.stringify(catalogPortrait));
	assert.equal(catalogPortrait.headerBg, catalogPortrait.shellBg, JSON.stringify(catalogPortrait));
	assert.equal(catalogPortrait.islandOverflowX, "clip", JSON.stringify(catalogPortrait));
	await assertNoIslandChildClipping(page, "390px /ui/button");

	// Landscape (>=640px sm breakpoint, <768px md) with symmetric 59px notch safe-area insets:
	// SidebarDrawer widens to 240+59=299px, inner <aside> fills 299px, and left drawer skips safe-right.
	await page.setViewportSize({ width: 734, height: 343 });
	await page.evaluate(() => {
		window.scrollTo(0, 0);
		document.documentElement.style.setProperty("--basalt-safe-left", "59px");
		document.documentElement.style.setProperty("--basalt-safe-right", "59px");
	});
	await page.getByRole("button", { name: "Open navigation menu" }).click();
	const drawer = page.getByRole("dialog", { name: "Navigation menu" });
	await drawer.waitFor();
	const drawerMetrics = await drawer.evaluate((node) => {
		const aside = node.querySelector<HTMLElement>("aside[data-basalt-sidebar]");
		const nav = aside?.querySelector<HTMLElement>('[data-slot="sidebar-nav"]');
		if (!aside || !nav) throw new Error("Missing drawer sidebar or nav");
		return {
			paddingTop: getComputedStyle(node).paddingTop,
			paddingLeft: getComputedStyle(node).paddingLeft,
			slot: node.getAttribute("data-slot"),
			drawerWidth: Math.round(node.getBoundingClientRect().width),
			asideWidth: Math.round(aside.getBoundingClientRect().width),
			asidePaddingLeft: getComputedStyle(aside).paddingLeft,
			asidePaddingRight: getComputedStyle(aside).paddingRight,
			navWidth: Math.round(nav.getBoundingClientRect().width),
		};
	});
	assert.equal(drawerMetrics.slot, "sidebar-drawer", JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.paddingTop, "0px", JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.paddingLeft, "0px", JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.drawerWidth, 299, JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.asideWidth, 299, JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.asidePaddingLeft, "59px", JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.asidePaddingRight, "0px", JSON.stringify(drawerMetrics));
	assert.equal(drawerMetrics.navWidth, 240, JSON.stringify(drawerMetrics));
	await page.keyboard.press("Escape");
	await drawer.waitFor({ state: "hidden" });
	await page.evaluate(() => {
		document.documentElement.style.removeProperty("--basalt-safe-left");
		document.documentElement.style.removeProperty("--basalt-safe-right");
	});

	// Template inset margin, intact overflow-x: clip, and no inner child clipping
	await page.setViewportSize({ width: 390, height: 780 });
	await page.goto(`${url}/view/ops-inbox`);
	await page.locator("[data-basalt-island]").waitFor();
	const templateMetrics = await page.evaluate(() => {
		const island = document.querySelector<HTMLElement>("[data-basalt-island]");
		if (!island) throw new Error("Missing template island");
		const box = island.getBoundingClientRect();
		return {
			left: Math.round(box.left),
			rightGap: Math.round(innerWidth - box.right),
			overflowX: getComputedStyle(island).overflowX,
		};
	});
	assert.equal(templateMetrics.left, 8, JSON.stringify(templateMetrics));
	assert.equal(templateMetrics.rightGap, 8, JSON.stringify(templateMetrics));
	assert.equal(templateMetrics.overflowX, "clip", JSON.stringify(templateMetrics));
	await assertNoIslandChildClipping(page, "390px /view/ops-inbox");

	// SheetContent long content stays scrollable on iPhone SE (320x568)
	await page.setViewportSize({ width: 320, height: 568 });
	await page.goto(`${url}/ui/sheet`);
	await page.getByRole("button", { name: "Open right panel" }).first().click();
	const sheet = page.getByRole("dialog", { name: "Account overview" });
	await sheet.waitFor();
	const sheetScroll = await sheet.evaluate((node) => {
		const body = node.querySelector<HTMLElement>('[data-slot="sheet-body"]');
		const footer = node.querySelector<HTMLElement>('[data-slot="sheet-footer"]');
		if (!body || !footer) throw new Error("Missing sheet body or footer");
		for (let i = 0; i < 20; i++) {
			const row = document.createElement("p");
			row.style.height = "48px";
			row.textContent = `Row ${i + 1}`;
			body.appendChild(row);
		}
		body.scrollTop = body.scrollHeight;
		return {
			bodyScrollTop: body.scrollTop,
			bodyOverflowY: getComputedStyle(body).overflowY,
			footerBottom: Math.round(footer.getBoundingClientRect().bottom),
			viewportHeight: innerHeight,
		};
	});
	assert.ok(sheetScroll.bodyScrollTop > 0, JSON.stringify(sheetScroll));
	assert.equal(sheetScroll.bodyOverflowY, "auto", JSON.stringify(sheetScroll));
	assert.ok(
		sheetScroll.footerBottom <= sheetScroll.viewportHeight + 1,
		JSON.stringify(sheetScroll),
	);
	await page.keyboard.press("Escape");
	await sheet.waitFor({ state: "hidden" });
	evidence.push("catalog/template/sheet mobile invariants verified");

	return evidence;
}
