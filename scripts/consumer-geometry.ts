import type { Page } from "playwright";

export async function assertConsumerGeometry(
	page: Page,
	mode: "standalone" | "tailwind",
): Promise<Record<string, unknown>> {
	// 1. Wait for Dialog portal content and let its entrance animation settle
	const portalContent = page.locator("#basalt-dialog-content");
	await portalContent.waitFor({ state: "visible", timeout: 10_000 });
	await page.waitForFunction(() => {
		const el = document.getElementById("basalt-dialog-content");
		if (!el) return false;
		const style = window.getComputedStyle(el);
		const transform = style.transform;
		return (
			style.opacity === "1" &&
			(transform === "none" ||
				!transform.includes("matrix") ||
				Math.abs(Number(transform.split(",")[0].replace("matrix(", "").trim()) - 1) < 0.01)
		);
	});

	// 2. Wait for baseline un-styled iframe to be fully loaded with its document elements ready
	await page.waitForFunction(() => {
		const frame = document.getElementById("raw-frame") as HTMLIFrameElement | null;
		if (!frame?.contentDocument) return false;
		const doc = frame.contentDocument;
		return Boolean(
			doc.getElementById("raw-btn") &&
			doc.getElementById("raw-input") &&
			doc.getElementById("raw-textarea") &&
			doc.getElementById("raw-table"),
		);
	});

	// 3. Test Accordion interaction: click trigger to expand and verify body is visible
	const accordionTrigger = page.locator("#basalt-accordion-trigger");
	await accordionTrigger.click();
	const accordionContent = page.locator("#basalt-accordion-content");
	await accordionContent.waitFor({ state: "visible", timeout: 5000 });

	// 4. Test dynamic disabled/loading transition on asChild anchor:
	// Focus dynamic anchor when enabled, then toggle loading state to true without shifting activeElement.
	// Verify focus remains on the same element while in loading state.
	// Pressing Tab must navigate away to next focusable element rather than being trapped.
	// Pressing Shift+Tab must navigate backward without trapping.
	const dynamicAnchor = page.locator("#dynamic-anchor-target");
	await dynamicAnchor.focus();
	const isFocusedBefore = await page.evaluate(
		() => document.activeElement?.id === "dynamic-anchor-target",
	);
	if (!isFocusedBefore) {
		throw new Error("expected #dynamic-anchor-target to be focused before toggle");
	}

	// Toggle loading state via programmatic state setter so activeElement is not shifted
	await page.evaluate(() => {
		const win = window as unknown as { setSwitchLoading?: (v: boolean) => void };
		win.setSwitchLoading?.(true);
	});

	await page.waitForFunction(() => {
		const el = document.getElementById("dynamic-anchor-target");
		return el?.getAttribute("aria-busy") === "true";
	});

	// Assert activeElement is still the exact same DOM node after transition
	const isStillFocused = await page.evaluate(
		() => document.activeElement?.id === "dynamic-anchor-target",
	);
	if (!isStillFocused) {
		throw new Error("expected focus to remain on dynamic anchor during transition to loading");
	}

	// Attempt physical mouse click using bounding box and page.mouse (bypasses Playwright aria-disabled check)
	const box = await dynamicAnchor.boundingBox();
	if (!box) {
		throw new Error("expected bounding box for dynamic anchor");
	}
	await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

	// Attempt DOM click()
	await page.evaluate(() => {
		const el = document.getElementById("dynamic-anchor-target");
		el?.click();
	});

	// Attempt keyboard activation (Enter, Space)
	await dynamicAnchor.press("Enter");
	await dynamicAnchor.press(" ");

	// Verify no navigation occurred
	const currentUrlHash = await page.evaluate(() => window.location.hash);
	if (currentUrlHash.includes("dynamic-forbidden")) {
		throw new Error("loading asChild anchor navigated to forbidden hash");
	}

	// Verify all click and click-capture handlers on parent and child remained at 0 calls
	const counts = await page.evaluate(() => {
		const win = window as unknown as {
			getDynamicCounts?: () => {
				parentClick: number;
				childClick: number;
				parentCapture: number;
				childCapture: number;
			};
		};
		return (
			win.getDynamicCounts?.() ?? {
				parentClick: -1,
				childClick: -1,
				parentCapture: -1,
				childCapture: -1,
			}
		);
	});
	if (
		counts.parentClick !== 0 ||
		counts.childClick !== 0 ||
		counts.parentCapture !== 0 ||
		counts.childCapture !== 0
	) {
		throw new Error(
			`expected 0 calls to click/capture handlers when loading, got: ${JSON.stringify(counts)}`,
		);
	}

	// Now press Tab to ensure focus leaves the disabled/loading anchor forward to #after-dynamic-anchor-btn
	await page.keyboard.press("Tab");
	const activeElementIdAfterTab = await page.evaluate(() => document.activeElement?.id);
	if (activeElementIdAfterTab !== "after-dynamic-anchor-btn") {
		throw new Error(
			`expected focus to leave loading anchor to after-dynamic-anchor-btn, got ${activeElementIdAfterTab}`,
		);
	}

	// Now press Shift+Tab from #after-dynamic-anchor-btn to ensure focus navigates backward past the tabIndex=-1 loading anchor to #toggle-loading-btn
	await page.keyboard.press("Shift+Tab");
	const activeElementIdAfterShiftTab = await page.evaluate(() => document.activeElement?.id);
	if (activeElementIdAfterShiftTab !== "toggle-loading-btn") {
		throw new Error(
			`expected focus on Shift+Tab to land on toggle-loading-btn, got ${activeElementIdAfterShiftTab}`,
		);
	}

	// 5. Test Combobox inside overflow-hidden LayerCard renders in portal outside card bounds
	const cardComboboxInput = page.locator("#card-combobox-input");
	await cardComboboxInput.fill("Clipped");
	const comboboxList = page.getByRole("listbox");
	await comboboxList.waitFor({ state: "visible", timeout: 5000 });
	await comboboxList.evaluate(async (node) => {
		await Promise.all(
			node
				.getAnimations()
				.filter((animation) => animation.timeline === document.timeline)
				.map((animation) => animation.finished),
		);
	});
	const cardBox = await page.locator("#basalt-card-overflow").boundingBox();
	const listBox = await comboboxList.boundingBox();
	const cardInputBox = await cardComboboxInput.boundingBox();
	if (!cardBox || !listBox || !cardInputBox) {
		throw new Error("expected bounding boxes for card, listbox, and card input");
	}
	// Listbox width matches input trigger width
	if (Math.abs(listBox.width - cardInputBox.width) > 2) {
		throw new Error(
			`expected listbox width (${listBox.width}) to match trigger width (${cardInputBox.width})`,
		);
	}
	// Listbox renders in portal outside card overflow boundary (flipped above card Y or extends below card bottom)
	const isRenderedOutsideCard =
		listBox.y + listBox.height <= cardBox.y ||
		listBox.y >= cardBox.y + cardBox.height ||
		listBox.y < cardBox.y ||
		listBox.y + listBox.height > cardBox.y + cardBox.height;
	if (!isRenderedOutsideCard) {
		throw new Error(
			`expected listbox to render beyond card overflow boundary: list=${JSON.stringify(listBox)}, card=${JSON.stringify(cardBox)}`,
		);
	}

	// Keyboard navigation: Explicitly hover Clipped 1 first to establish initial active descendant under pointer.
	// Then press ArrowUp while keeping pointer stationary to wrap to last item (Clipped 40).
	// Programmatic list scroll under stationary pointer must NOT revert active descendant.
	// Verify list is scroll-constrained (scrollHeight > clientHeight),
	// scrollIntoView triggers (scrollTop > 0), active descendant is visible inside scroll view,
	// and input keeps activeElement focus.
	const option1 = page.getByRole("option", { name: "Clipped 1", exact: true });
	await option1.hover();
	await page.waitForFunction(
		() =>
			document.getElementById(
				document.querySelector("#card-combobox-input")?.getAttribute("aria-activedescendant") ?? "",
			)?.textContent === "Clipped 1",
	);

	await page.keyboard.press("ArrowUp");
	await page.waitForFunction(() => {
		const input = document.getElementById("card-combobox-input");
		const actId = input?.getAttribute("aria-activedescendant");
		const actEl = actId ? document.getElementById(actId) : null;
		const controlsId = input?.getAttribute("aria-controls");
		const listEl = controlsId ? document.getElementById(controlsId) : null;
		const r = actEl?.getBoundingClientRect();
		const b = listEl?.getBoundingClientRect();
		return (
			actEl?.textContent === "Clipped 40" &&
			Boolean(r && b && r.top >= b.top - 1 && r.bottom <= b.bottom + 1)
		);
	});

	const scrollInfo = await cardComboboxInput.evaluate((input) => {
		const actId = input.getAttribute("aria-activedescendant");
		const actEl = actId ? document.getElementById(actId) : null;
		const controlsId = input.getAttribute("aria-controls");
		const listEl = controlsId ? document.getElementById(controlsId) : null;
		const r = actEl?.getBoundingClientRect();
		const b = listEl?.getBoundingClientRect();
		return {
			text: actEl?.textContent,
			focused: document.activeElement === input,
			visible: Boolean(r && b && r.top >= b.top - 1 && r.bottom <= b.bottom + 1),
			scrollHeight: listEl?.scrollHeight ?? 0,
			clientHeight: listEl?.clientHeight ?? 0,
			scrollTop: listEl?.scrollTop ?? 0,
		};
	});
	if (scrollInfo.text !== "Clipped 40") {
		throw new Error(`expected active descendant to be Clipped 40, got ${scrollInfo.text}`);
	}
	if (!scrollInfo.focused) {
		throw new Error("expected input to retain focus during keyboard navigation");
	}
	if (scrollInfo.scrollHeight <= scrollInfo.clientHeight) {
		throw new Error(
			`expected scrollable list: scrollHeight (${scrollInfo.scrollHeight}) should be greater than clientHeight (${scrollInfo.clientHeight})`,
		);
	}
	if (scrollInfo.scrollTop <= 0) {
		throw new Error(
			`expected list to scroll down to last item: scrollTop (${scrollInfo.scrollTop}) should be > 0`,
		);
	}
	if (!scrollInfo.visible) {
		throw new Error("expected active descendant Clipped 40 to be scrolled into visible list area");
	}

	// Assert option center is hit by elementFromPoint (proving it is NOT clipped or occluded by card)
	const option3 = page.getByRole("option", { name: "Clipped 3", exact: true });
	await option3.scrollIntoViewIfNeeded();
	const isOption3Visible = await option3.evaluate((el) => {
		const r = el.getBoundingClientRect();
		const topEl = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
		return el.contains(topEl);
	});
	if (!isOption3Visible) {
		throw new Error(
			"expected Clipped 3 option center to be hit by elementFromPoint outside card bounds",
		);
	}

	// Pointer selection: click Clipped 3, assert listbox closes and input updates value
	await option3.click();
	await comboboxList.waitFor({ state: "hidden", timeout: 5000 });
	const updatedValue = await cardComboboxInput.inputValue();
	if (updatedValue !== "Clipped 3") {
		throw new Error(`expected card combobox input value to be 'Clipped 3', got '${updatedValue}'`);
	}

	// Reopen combobox list with click, then click an outside button that calls mousedown preventDefault() to keep input focus.
	// Radix DismissableLayer must still trigger onOpenChange(false) and dismiss the listbox while input remains focused.
	await cardComboboxInput.click();
	await comboboxList.waitFor({ state: "visible", timeout: 5000 });
	const outsideBtn = page.locator("#outside-prevent-mousedown-btn");
	await outsideBtn.click();
	await comboboxList.waitFor({ state: "hidden", timeout: 5000 });
	const isInputStillFocusedAfterOutsideClick = await cardComboboxInput.evaluate(
		(el) => document.activeElement === el,
	);
	if (!isInputStillFocusedAfterOutsideClick) {
		throw new Error(
			"expected input to remain focused after clicking mousedown-prevented outside button",
		);
	}
	const outsideClickCount = await page.evaluate(
		() => (window as unknown as { outsideClicks?: number }).outsideClicks ?? 0,
	);
	if (outsideClickCount !== 1) {
		throw new Error(`expected outside button click handler to fire once, got ${outsideClickCount}`);
	}

	// 6. Test Combobox nested inside Dialog
	// Record close attempts before pressing Escape to ensure Escape on listbox does NOT bubble close request to Dialog
	const initialDialogCloseAttempts = await page.evaluate(
		() =>
			(window as unknown as { getDialogCloseAttempts?: () => number }).getDialogCloseAttempts?.() ??
			0,
	);
	const dialogComboboxInput = page.locator("#dialog-combobox-input");
	await dialogComboboxInput.fill("Dialog");
	const dialogList = page.getByRole("listbox");
	await dialogList.waitFor({ state: "visible", timeout: 5000 });
	// First Escape closes nested listbox, Dialog remains open and receives 0 close attempts
	await page.keyboard.press("Escape");
	await dialogList.waitFor({ state: "hidden", timeout: 5000 });
	const isDialogStillOpen = await page.getByRole("dialog").count();
	if (isDialogStillOpen === 0) {
		throw new Error("Escape closed Dialog instead of closing nested listbox first");
	}
	const afterEscapeDialogCloseAttempts = await page.evaluate(
		() =>
			(window as unknown as { getDialogCloseAttempts?: () => number }).getDialogCloseAttempts?.() ??
			0,
	);
	if (afterEscapeDialogCloseAttempts !== initialDialogCloseAttempts) {
		throw new Error(
			`expected 0 dialog close attempts from listbox Escape, got ${afterEscapeDialogCloseAttempts - initialDialogCloseAttempts}`,
		);
	}

	// 7. Test Autocomplete blur and Tab/Shift+Tab commit behavior without focus stealing
	const autoInput = page.locator("#test-autocomplete-input");

	// A: Type freeform text, Tab to #autocomplete-after-btn: commits once and focus lands on after button
	await autoInput.fill("custom freeform");
	await page.keyboard.press("Tab");
	await page.waitForTimeout(60);
	const activeAfterTab = await page.evaluate(() => document.activeElement?.id);
	if (activeAfterTab !== "autocomplete-after-btn") {
		throw new Error(
			`expected focus to advance to autocomplete-after-btn on Tab, got ${activeAfterTab}`,
		);
	}
	let commits = await page.evaluate(
		() =>
			(
				window as unknown as { getAutocompleteCommits?: () => string[] }
			).getAutocompleteCommits?.() ?? [],
	);
	if (commits.length !== 1 || commits[0] !== "custom freeform") {
		throw new Error(
			`expected ['custom freeform'] commit on Tab blur, got ${JSON.stringify(commits)}`,
		);
	}

	// B: Focus again, type exact label "Banana", Shift+Tab to #autocomplete-before-btn:
	// commits matching value "val-banana" once, and focus lands on before button
	await autoInput.focus();
	await autoInput.fill("Banana");
	await page.keyboard.press("Shift+Tab");
	await page.waitForTimeout(60);
	const activeAfterShiftTab = await page.evaluate(() => document.activeElement?.id);
	if (activeAfterShiftTab !== "autocomplete-before-btn") {
		throw new Error(
			`expected focus to retreat to autocomplete-before-btn on Shift+Tab, got ${activeAfterShiftTab}`,
		);
	}
	commits = await page.evaluate(
		() =>
			(
				window as unknown as { getAutocompleteCommits?: () => string[] }
			).getAutocompleteCommits?.() ?? [],
	);
	if (commits.length !== 2 || commits[1] !== "val-banana") {
		throw new Error(
			`expected ['custom freeform', 'val-banana'] commits after Shift+Tab, got ${JSON.stringify(commits)}`,
		);
	}

	// 8. Test DatePicker ref forwarding, native reset, and invalid required submission
	// A: Check forwarded ref attached to underlying native INPUT
	const dateRefTag = await page.evaluate(
		() => (window as unknown as { getDateRefTag?: () => string | null }).getDateRefTag?.() ?? null,
	);
	if (dateRefTag !== "INPUT") {
		throw new Error(`expected DatePicker forwarded ref to target native INPUT, got ${dateRefTag}`);
	}
	const dateRefEvents = await page.evaluate(
		() => (window as unknown as { getDateRefEvents?: () => string[] }).getDateRefEvents?.() ?? [],
	);
	if (!dateRefEvents.includes("attach:INPUT")) {
		throw new Error(`expected ref attach event in ${JSON.stringify(dateRefEvents)}`);
	}

	// B: Select date 2026-09-02 from calendar, assert form value updates, then reset form and assert restored
	const dateTrigger = page.locator("#test-date-picker");
	await dateTrigger.click();
	await page.locator('button[aria-label="2026-09-02"]').click();
	const formValBeforeReset = await page.evaluate(() =>
		new FormData(document.getElementById("datepicker-test-form") as HTMLFormElement).get(
			"test_date",
		),
	);
	if (formValBeforeReset !== "2026-09-02") {
		throw new Error(`expected form value 2026-09-02 before reset, got ${formValBeforeReset}`);
	}
	await page.locator("#datepicker-reset-btn").click();
	await page.waitForFunction(
		() =>
			new FormData(document.getElementById("datepicker-test-form") as HTMLFormElement).get(
				"test_date",
			) === "2026-09-01",
	);

	// C: Cancelled reset test: select 2026-09-02, set shouldCancelDateReset=true, click reset button.
	// Form's React onReset calls preventDefault(). Value must stay 2026-09-02.
	await dateTrigger.click();
	await page.locator('button[aria-label="2026-09-02"]').click();
	await page.evaluate(() => {
		(window as unknown as { shouldCancelDateReset?: boolean }).shouldCancelDateReset = true;
	});
	await page.locator("#datepicker-reset-btn").click();
	await page.waitForTimeout(60);
	const formValAfterCancelledReset = await page.evaluate(() =>
		new FormData(document.getElementById("datepicker-test-form") as HTMLFormElement).get(
			"test_date",
		),
	);
	if (formValAfterCancelledReset !== "2026-09-02") {
		throw new Error(
			`expected form value 2026-09-02 to be preserved after cancelled reset, got ${formValAfterCancelledReset}`,
		);
	}
	await page.evaluate(() => {
		(window as unknown as { shouldCancelDateReset?: boolean }).shouldCancelDateReset = false;
	});

	// D: Submit initially-empty required form, assert visible trigger receives focus and invalid error
	const emptyRequiredTrigger = page.locator("#test-empty-required-picker");
	await page.locator("#datepicker-empty-submit-btn").click();
	await page.waitForTimeout(60);
	const activeAfterSubmit = await page.evaluate(() => document.activeElement?.id);
	if (activeAfterSubmit !== "test-empty-required-picker") {
		throw new Error(
			`expected visible trigger to receive focus on invalid submit, got ${activeAfterSubmit}`,
		);
	}
	const isTriggerInvalid = await emptyRequiredTrigger.getAttribute("aria-invalid");
	if (isTriggerInvalid !== "true") {
		throw new Error(`expected trigger aria-invalid="true", got ${isTriggerInvalid}`);
	}
	const alertText = await page.locator("#test-empty-required-picker-error").textContent();
	if (!alertText) {
		throw new Error("expected visible error message element for required validation");
	}

	// E: DatePicker Range Reset & Cancelled Reset with parent onReset setState
	const rangeTrigger = page.locator("#test-range-date-picker");
	await rangeTrigger.click();
	await page.locator('button[aria-label="2026-09-02"]').click();
	await page.locator('button[aria-label="2026-09-04"]').click();
	const rangeValBeforeReset = await page.evaluate(() =>
		new FormData(document.getElementById("datepicker-range-test-form") as HTMLFormElement).get(
			"test_range",
		),
	);
	if (rangeValBeforeReset !== "2026-09-02/2026-09-04") {
		throw new Error(
			`expected range form value 2026-09-02/2026-09-04 before reset, got ${rangeValBeforeReset}`,
		);
	}

	// Normal range reset
	await page.locator("#datepicker-range-reset-btn").click();
	await page.waitForFunction(
		() =>
			new FormData(document.getElementById("datepicker-range-test-form") as HTMLFormElement).get(
				"test_range",
			) === "2026-09-01/2026-09-03" &&
			document.getElementById("range-reset-rerender-count")?.textContent === "1",
	);

	// Cancelled range reset
	await rangeTrigger.click();
	await page.locator('button[aria-label="2026-09-02"]').click();
	await page.locator('button[aria-label="2026-09-04"]').click();
	await page.evaluate(() => {
		(window as unknown as { shouldCancelRangeReset?: boolean }).shouldCancelRangeReset = true;
	});
	await page.locator("#datepicker-range-reset-btn").click();
	await page.waitForTimeout(60);
	const rangeValAfterCancelled = await page.evaluate(() => ({
		val: new FormData(document.getElementById("datepicker-range-test-form") as HTMLFormElement).get(
			"test_range",
		),
		rerender: document.getElementById("range-reset-rerender-count")?.textContent,
	}));
	if (rangeValAfterCancelled.val !== "2026-09-02/2026-09-04") {
		throw new Error(
			`expected range form value 2026-09-02/2026-09-04 after cancelled reset, got ${rangeValAfterCancelled.val}`,
		);
	}
	if (rangeValAfterCancelled.rerender !== "2") {
		throw new Error(
			`expected range rerender count to reach 2, got ${rangeValAfterCancelled.rerender}`,
		);
	}
	await page.evaluate(() => {
		(window as unknown as { shouldCancelRangeReset?: boolean }).shouldCancelRangeReset = false;
	});

	// 9. Test Typeahead (Combobox / Autocomplete) & Group (Checkbox.Group / Switch.Group) native reset & cancelled reset
	// A: Typeahead selection update
	const cbInput = page.locator("#test-reset-combobox");
	await cbInput.click();
	await cbInput.fill("Beta");
	await page
		.locator('[role="listbox"][data-state="open"]')
		.getByRole("option", { name: "Beta", exact: true })
		.click();
	const acInput = page.locator("#test-reset-autocomplete");
	await acInput.click();
	await acInput.fill("Beta");
	await page
		.locator('[role="listbox"][data-state="open"]')
		.getByRole("option", { name: "Beta", exact: true })
		.click();

	// Checkbox & Switch item toggle: click Beta to check, click Alpha to uncheck
	const cbAlpha = page.getByRole("checkbox", { name: "Alpha Checkbox", exact: true });
	const cbBeta = page.getByRole("checkbox", { name: "Beta Checkbox", exact: true });
	await cbBeta.click();
	await cbAlpha.click();

	const swAlpha = page.getByRole("switch", { name: "Alpha Switch", exact: true });
	const swBeta = page.getByRole("switch", { name: "Beta Switch", exact: true });
	await swBeta.click();
	await swAlpha.click();

	// Controlled groups: initially "a". Click Beta to check, click Alpha to uncheck -> calls registered and UI/FormData to "b"
	const ctrlCbAlpha = page.getByRole("checkbox", {
		name: "Alpha Controlled Checkbox",
		exact: true,
	});
	const ctrlCbBeta = page.getByRole("checkbox", { name: "Beta Controlled Checkbox", exact: true });
	await ctrlCbBeta.click();
	await ctrlCbAlpha.click();

	const ctrlSwAlpha = page.getByRole("switch", { name: "Alpha Controlled Switch", exact: true });
	const ctrlSwBeta = page.getByRole("switch", { name: "Beta Controlled Switch", exact: true });
	await ctrlSwBeta.click();
	await ctrlSwAlpha.click();

	// Verify changed values before normal reset
	const formBeforeReset = await page.evaluate(() => {
		const f = document.getElementById("typeahead-group-test-form") as HTMLFormElement;
		const fd = new FormData(f);
		return {
			combobox: fd.get("test_combobox"),
			autocomplete: fd.get("test_autocomplete"),
			checkboxes: fd.getAll("test_checkbox"),
			switches: fd.getAll("test_switch"),
			controlledCheckboxes: fd.getAll("test_controlled_checkbox"),
			controlledSwitches: fd.getAll("test_controlled_switch"),
		};
	});
	if (
		formBeforeReset.combobox !== "b" ||
		formBeforeReset.autocomplete !== "b" ||
		JSON.stringify(formBeforeReset.checkboxes) !== JSON.stringify(["b"]) ||
		JSON.stringify(formBeforeReset.switches) !== JSON.stringify(["b"]) ||
		JSON.stringify(formBeforeReset.controlledCheckboxes) !== JSON.stringify(["b"]) ||
		JSON.stringify(formBeforeReset.controlledSwitches) !== JSON.stringify(["b"])
	) {
		throw new Error(
			`expected controls to reflect selection before reset, got: ${JSON.stringify(formBeforeReset)}`,
		);
	}

	const callsBeforeNormal = await page.evaluate(() => {
		const w = window as unknown as {
			getControlledGroupEvidence?: () => {
				checkboxCalls: string[][];
				switchCalls: string[][];
				uncontrolledCheckboxCalls: string[][];
				uncontrolledSwitchCalls: string[][];
			};
			getResetRerenderCount?: () => number;
		};
		return {
			evidence: w.getControlledGroupEvidence?.(),
			rerenderCount: w.getResetRerenderCount?.() ?? 0,
		};
	});
	if (
		callsBeforeNormal.evidence?.checkboxCalls.length !== 2 ||
		callsBeforeNormal.evidence?.switchCalls.length !== 2
	) {
		throw new Error(
			`expected 2 calls each for controlled checkbox and switch updates, got: ${JSON.stringify(callsBeforeNormal.evidence)}`,
		);
	}

	// Normal reset: click reset button, verify all restore to defaults ("a"), rerender triggers, controlled stays "b"
	await page.locator("#typeahead-group-reset-btn").click();
	await page.waitForFunction(() => {
		const f = document.getElementById("typeahead-group-test-form") as HTMLFormElement;
		const fd = new FormData(f);
		const rerenderEl = document.getElementById("reset-rerender-count");
		return (
			fd.get("test_combobox") === "a" &&
			fd.get("test_autocomplete") === "a" &&
			JSON.stringify(fd.getAll("test_checkbox")) === JSON.stringify(["a"]) &&
			JSON.stringify(fd.getAll("test_switch")) === JSON.stringify(["a"]) &&
			JSON.stringify(fd.getAll("test_controlled_checkbox")) === JSON.stringify(["b"]) &&
			JSON.stringify(fd.getAll("test_controlled_switch")) === JSON.stringify(["b"]) &&
			rerenderEl?.textContent === "1"
		);
	});

	const callsAfterNormal = await page.evaluate(() => {
		const w = window as unknown as {
			getControlledGroupEvidence?: () => {
				checkboxCalls: string[][];
				switchCalls: string[][];
				uncontrolledCheckboxCalls: string[][];
				uncontrolledSwitchCalls: string[][];
			};
		};
		return w.getControlledGroupEvidence?.();
	});
	if (
		callsAfterNormal?.checkboxCalls.length !== callsBeforeNormal.evidence?.checkboxCalls.length ||
		callsAfterNormal?.switchCalls.length !== callsBeforeNormal.evidence?.switchCalls.length
	) {
		throw new Error(
			`controlled groups must not notify onValueChange on normal reset: ${JSON.stringify({
				before: callsBeforeNormal.evidence,
				after: callsAfterNormal,
			})}`,
		);
	}

	// B: Cancelled reset test
	// Change controls to "b"
	await cbInput.click();
	await cbInput.fill("Beta");
	await page
		.locator('[role="listbox"][data-state="open"]')
		.getByRole("option", { name: "Beta", exact: true })
		.click();
	await acInput.click();
	await acInput.fill("Beta");
	await page
		.locator('[role="listbox"][data-state="open"]')
		.getByRole("option", { name: "Beta", exact: true })
		.click();
	await cbBeta.click();
	await cbAlpha.click();
	await swBeta.click();
	await swAlpha.click();

	const callsBeforeCancel = await page.evaluate(() => {
		const w = window as unknown as {
			getControlledGroupEvidence?: () => {
				checkboxCalls: string[][];
				switchCalls: string[][];
				uncontrolledCheckboxCalls: string[][];
				uncontrolledSwitchCalls: string[][];
			};
			shouldCancelTypeaheadGroupReset?: boolean;
		};
		w.shouldCancelTypeaheadGroupReset = true;
		return w.getControlledGroupEvidence?.();
	});

	await page.locator("#typeahead-group-reset-btn").click();
	await page.waitForTimeout(80);

	const formAfterCancelledReset = await page.evaluate(() => {
		const f = document.getElementById("typeahead-group-test-form") as HTMLFormElement;
		const fd = new FormData(f);
		const rerenderEl = document.getElementById("reset-rerender-count");
		const w = window as unknown as {
			getControlledGroupEvidence?: () => {
				checkboxCalls: string[][];
				switchCalls: string[][];
				uncontrolledCheckboxCalls: string[][];
				uncontrolledSwitchCalls: string[][];
			};
		};
		return {
			combobox: fd.get("test_combobox"),
			autocomplete: fd.get("test_autocomplete"),
			checkboxes: fd.getAll("test_checkbox"),
			switches: fd.getAll("test_switch"),
			controlledCheckboxes: fd.getAll("test_controlled_checkbox"),
			controlledSwitches: fd.getAll("test_controlled_switch"),
			rerender: rerenderEl?.textContent,
			calls: w.getControlledGroupEvidence?.(),
		};
	});
	if (
		formAfterCancelledReset.combobox !== "b" ||
		formAfterCancelledReset.autocomplete !== "b" ||
		JSON.stringify(formAfterCancelledReset.checkboxes) !== JSON.stringify(["b"]) ||
		JSON.stringify(formAfterCancelledReset.switches) !== JSON.stringify(["b"]) ||
		JSON.stringify(formAfterCancelledReset.controlledCheckboxes) !== JSON.stringify(["b"]) ||
		JSON.stringify(formAfterCancelledReset.controlledSwitches) !== JSON.stringify(["b"])
	) {
		throw new Error(
			`expected controls to preserve selection "b" after cancelled reset, got: ${JSON.stringify(formAfterCancelledReset)}`,
		);
	}
	if (formAfterCancelledReset.rerender !== "2") {
		throw new Error(
			`expected rerender count to reach 2 after cancelled reset, got ${formAfterCancelledReset.rerender}`,
		);
	}
	if (
		formAfterCancelledReset.calls?.uncontrolledCheckboxCalls.length !==
			callsBeforeCancel?.uncontrolledCheckboxCalls.length ||
		formAfterCancelledReset.calls?.uncontrolledSwitchCalls.length !==
			callsBeforeCancel?.uncontrolledSwitchCalls.length
	) {
		throw new Error("uncontrolled groups must not notify onValueChange on cancelled reset");
	}
	if (
		formAfterCancelledReset.calls?.checkboxCalls.length !==
			callsBeforeCancel?.checkboxCalls.length ||
		formAfterCancelledReset.calls?.switchCalls.length !== callsBeforeCancel?.switchCalls.length
	) {
		throw new Error("controlled groups must not notify onValueChange on cancelled reset");
	}

	// C: Checkbox & Switch Group Ref lifecycle & Reset verification
	for (const kind of ["checkbox", "switch"] as const) {
		const formSelector = `#ref-reset-form-${kind}`;
		await page.waitForFunction(
			(selector) => document.querySelector(selector) != null,
			formSelector,
		);

		// 1. Save original DOM node & swap ref
		await page.evaluate((k) => {
			const fs = document.getElementById(`ref-reset-group-${k}`) as HTMLFieldSetElement;
			(window as unknown as Record<string, HTMLFieldSetElement | undefined>)[`original_${k}`] = fs;
			const w = (window as unknown as Record<string, { swapRef: () => void }>)[`harness_${k}`];
			w.swapRef();
		}, kind);
		await page.waitForTimeout(60);

		// 2. Verify swapped ref (old cleared via cleanup, exact same FIELDSET node kept, event sequence)
		const swappedProof = await page.evaluate((k) => {
			const w = (
				window as unknown as Record<
					string,
					{
						getProof: () => {
							nodes: (string | null)[];
							events: string[];
							changes: string[][];
							cleared: boolean;
							same: boolean;
						};
					}
				>
			)[`harness_${k}`];
			return w.getProof();
		}, kind);

		if (!swappedProof.cleared || !swappedProof.same) {
			throw new Error(
				`${kind} group ref swap failed cleared/same check: ${JSON.stringify(swappedProof)}`,
			);
		}
		if (
			JSON.stringify(swappedProof.events) !==
			JSON.stringify(["set:0:FIELDSET", "cleanup:0", "set:1:FIELDSET"])
		) {
			throw new Error(
				`expected ${kind} ref swap events to match React 19 cleanup protocol, got: ${JSON.stringify(swappedProof.events)}`,
			);
		}

		// 3. User selects Beta (click Beta then unclick Alpha)
		const roleName = kind;
		const alpha = page.getByRole(roleName, { name: `Alpha ${kind} Harness`, exact: true });
		const beta = page.getByRole(roleName, { name: `Beta ${kind} Harness`, exact: true });
		await beta.click();
		await alpha.click();

		const readState = () =>
			page.evaluate((k) => {
				const form = document.getElementById(`ref-reset-form-${k}`) as HTMLFormElement;
				const fd = new FormData(form);
				const items = [...form.querySelectorAll(`[role="${k}"]`)] as HTMLElement[];
				const w = (
					window as unknown as Record<
						string,
						{
							getProof: () => {
								nodes: (string | null)[];
								events: string[];
								changes: string[][];
							};
						}
					>
				)[`harness_${k}`];
				return {
					values: fd.getAll(`choice_${k}`),
					states: items.map((el) => el.getAttribute("aria-checked")),
					changes: w.getProof().changes.length,
					resets: form.dataset.resets,
				};
			}, kind);

		const beforeReset = await readState();
		if (JSON.stringify(beforeReset.values) !== JSON.stringify(["b"])) {
			throw new Error(
				`expected ${kind} value to be ["b"] after selecting Beta, got: ${JSON.stringify(beforeReset.values)}`,
			);
		}

		// 4. Cancelled Reset: preventDefault, does not change values, does not add extra changes
		await page.evaluate(() => {
			(window as unknown as { cancelGroupRefReset?: boolean }).cancelGroupRefReset = true;
		});
		await page.locator(`#ref-reset-btn-${kind}`).click();
		await page.waitForFunction(
			({ kind, previousResets }) => {
				const form = document.getElementById(`ref-reset-form-${kind}`) as HTMLFormElement;
				return Number(form.dataset.resets ?? "0") > previousResets;
			},
			{ kind, previousResets: Number(beforeReset.resets ?? "0") },
		);

		const cancelledState = await readState();
		if (
			JSON.stringify(cancelledState.values) !== JSON.stringify(["b"]) ||
			JSON.stringify(cancelledState.states) !== JSON.stringify(["false", "true"]) ||
			cancelledState.changes !== beforeReset.changes ||
			cancelledState.resets !== "1"
		) {
			throw new Error(
				`expected ${kind} to maintain state on cancelled reset, got: ${JSON.stringify(cancelledState)}`,
			);
		}

		// 5. Normal Reset: restores to ["a"], does not add extra changes
		await page.evaluate(() => {
			(window as unknown as { cancelGroupRefReset?: boolean }).cancelGroupRefReset = false;
		});
		await page.locator(`#ref-reset-btn-${kind}`).click();
		await page.waitForFunction((k) => {
			const form = document.getElementById(`ref-reset-form-${k}`) as HTMLFormElement;
			const values = new FormData(form).getAll(`choice_${k}`);
			const states = [...form.querySelectorAll(`[role="${k}"]`)].map((el) =>
				el.getAttribute("aria-checked"),
			);
			return (
				JSON.stringify(values) === JSON.stringify(["a"]) &&
				JSON.stringify(states) === JSON.stringify(["true", "false"])
			);
		}, kind);

		const normalResetState = await readState();
		if (
			JSON.stringify(normalResetState.values) !== JSON.stringify(["a"]) ||
			JSON.stringify(normalResetState.states) !== JSON.stringify(["true", "false"]) ||
			normalResetState.changes !== beforeReset.changes ||
			normalResetState.resets !== "2"
		) {
			throw new Error(
				`expected ${kind} to reset to default on normal reset, got: ${JSON.stringify(normalResetState)}`,
			);
		}

		// 6. Unmount group truly via shown=false and verify complete cleanup protocol
		await page.evaluate((k) => {
			const w = (window as unknown as Record<string, { unmountGroup: () => void }>)[`harness_${k}`];
			w.unmountGroup();
		}, kind);
		await page.waitForTimeout(60);

		const finalProof = await page.evaluate((k) => {
			const w = (
				window as unknown as Record<
					string,
					{
						getProof: () => {
							nodes: (string | null)[];
							events: string[];
						};
					}
				>
			)[`harness_${k}`];
			return w.getProof();
		}, kind);

		if (finalProof.nodes.some((n) => n !== null)) {
			throw new Error(
				`expected all nodes in ${kind} harness to be null after unmount, got: ${JSON.stringify(finalProof.nodes)}`,
			);
		}
		if (
			JSON.stringify(finalProof.events) !==
			JSON.stringify(["set:0:FIELDSET", "cleanup:0", "set:1:FIELDSET", "cleanup:1"])
		) {
			throw new Error(
				`expected ${kind} final events to match cleanup protocol, got: ${JSON.stringify(finalProof.events)}`,
			);
		}
	}

	await page.evaluate(() => {
		(
			window as unknown as { shouldCancelTypeaheadGroupReset?: boolean }
		).shouldCancelTypeaheadGroupReset = false;
	});

	const data = await page.evaluate(() => {
		function getEl(id: string): HTMLElement {
			const el = document.getElementById(id);
			if (!el) throw new Error(`element #${id} missing`);
			return el;
		}

		const hostBtn = getEl("host-btn");
		const hostInput = getEl("host-input");
		const hostTextarea = getEl("host-textarea");
		const hostTable = getEl("host-table");

		const frame = getEl("raw-frame") as HTMLIFrameElement;
		const rawDoc = frame.contentDocument;
		if (!rawDoc) throw new Error("raw-frame contentDocument missing");
		const rawBtn = rawDoc.getElementById("raw-btn");
		const rawInput = rawDoc.getElementById("raw-input");
		const rawTextarea = rawDoc.getElementById("raw-textarea");
		const rawTable = rawDoc.getElementById("raw-table");
		if (!rawBtn || !rawInput || !rawTextarea || !rawTable || !rawDoc.defaultView) {
			throw new Error("raw iframe elements missing");
		}

		const basaltSerifInput = getEl("basalt-serif-input");
		const basaltSerifButton = getEl("basalt-serif-button");
		const basaltSerifMonoButton = getEl("basalt-serif-mono-button");
		const basaltFontCard = getEl("basalt-font-card");
		const basaltInternalNativeButton = getEl("basalt-internal-native-button");
		const basaltInput = getEl("basalt-input");
		const basaltTextarea = getEl("basalt-textarea");
		const basaltBtnDefault = getEl("basalt-btn-default");
		const basaltBtnOutline = getEl("basalt-btn-outline");
		const basaltBtnAnchor = getEl("basalt-btn-anchor");
		const basaltBtnAnchorDisabled = getEl("basalt-btn-anchor-disabled");
		const basaltCheckbox = getEl("basalt-checkbox");
		const basaltSwitch = getEl("basalt-switch");
		const basaltSelectTrigger = getEl("basalt-select-trigger");
		const basaltCard = getEl("basalt-card");
		const basaltCardInput = getEl("basalt-card-input");
		const basaltTable = getEl("basalt-table");
		const basaltAccordionTrigger = getEl("basalt-accordion-trigger");
		const basaltAccordionContent = getEl("basalt-accordion-content");
		const shortcutParent = getEl("shortcut-parent");
		const basaltCommandShortcut = getEl("basalt-command-shortcut");
		const portalInput = getEl("portal-input");
		const portalBtn = getEl("portal-btn");

		// Surface elements
		const basaltBanner = getEl("basalt-banner");
		const bannerP = basaltBanner.querySelector("p");
		const basaltEmpty = getEl("basalt-empty");
		const emptyPs = basaltEmpty.querySelectorAll("p");
		const pageHeaderWrap = getEl("basalt-page-header-wrap");
		const basaltPageHeader = pageHeaderWrap.querySelector("header") ?? pageHeaderWrap;
		const pageHeaderH1 = basaltPageHeader.querySelector("h1");
		const pageHeaderP = basaltPageHeader.querySelector("p");
		const basaltDl = getEl("basalt-description-list");
		const basaltDd = basaltDl.querySelector("dd");
		const basaltCodeBlock = getEl("basalt-code-block");
		const basaltTextH2 = getEl("basalt-text-h2");
		const basaltTextP = getEl("basalt-text-p");
		const basaltTextHeading = getEl("basalt-text-heading");
		const breadcrumbsWrap = getEl("basalt-breadcrumbs-wrap");
		const basaltBreadcrumbs = breadcrumbsWrap.querySelector("nav") ?? breadcrumbsWrap;
		const breadcrumbAnchor = basaltBreadcrumbs.querySelector("a");
		const basaltBadge = getEl("basalt-badge");

		const hostBtnStyle = window.getComputedStyle(hostBtn);
		const hostInputStyle = window.getComputedStyle(hostInput);
		const hostTextareaStyle = window.getComputedStyle(hostTextarea);
		const hostTableStyle = window.getComputedStyle(hostTable);

		const rawBtnStyle = rawDoc.defaultView.getComputedStyle(rawBtn);
		const rawInputStyle = rawDoc.defaultView.getComputedStyle(rawInput);
		const rawTextareaStyle = rawDoc.defaultView.getComputedStyle(rawTextarea);
		const rawTableStyle = rawDoc.defaultView.getComputedStyle(rawTable);

		const basaltSerifInputStyle = window.getComputedStyle(basaltSerifInput);
		const basaltSerifButtonStyle = window.getComputedStyle(basaltSerifButton);
		const basaltSerifMonoButtonStyle = window.getComputedStyle(basaltSerifMonoButton);
		const basaltFontCardStyle = window.getComputedStyle(basaltFontCard);
		const basaltInternalNativeButtonStyle = window.getComputedStyle(basaltInternalNativeButton);
		const basaltInputStyle = window.getComputedStyle(basaltInput);
		const basaltTextareaStyle = window.getComputedStyle(basaltTextarea);
		const basaltBtnDefaultStyle = window.getComputedStyle(basaltBtnDefault);
		const basaltBtnOutlineStyle = window.getComputedStyle(basaltBtnOutline);
		const basaltBtnAnchorStyle = window.getComputedStyle(basaltBtnAnchor);
		const basaltCardStyle = window.getComputedStyle(basaltCard);
		const basaltTableStyle = window.getComputedStyle(basaltTable);
		const basaltAccordionTriggerStyle = window.getComputedStyle(basaltAccordionTrigger);
		const basaltShortcutStyle = window.getComputedStyle(basaltCommandShortcut);

		const portalInputStyle = window.getComputedStyle(portalInput);
		const portalBtnStyle = window.getComputedStyle(portalBtn);

		const bannerStyle = window.getComputedStyle(basaltBanner);
		const bannerPStyle = bannerP ? window.getComputedStyle(bannerP) : null;
		const emptyP0Style = emptyPs[0] ? window.getComputedStyle(emptyPs[0]) : null;
		const emptyP1Style = emptyPs[1] ? window.getComputedStyle(emptyPs[1]) : null;
		const pageHeaderH1Style = pageHeaderH1 ? window.getComputedStyle(pageHeaderH1) : null;
		const pageHeaderPStyle = pageHeaderP ? window.getComputedStyle(pageHeaderP) : null;
		const dlStyle = window.getComputedStyle(basaltDl);
		const ddStyle = basaltDd ? window.getComputedStyle(basaltDd) : null;
		const codeBlockStyle = window.getComputedStyle(
			basaltCodeBlock.querySelector("pre") as HTMLElement,
		);
		const textH2Style = window.getComputedStyle(basaltTextH2);
		const textPStyle = window.getComputedStyle(basaltTextP);
		const textHeadingStyle = window.getComputedStyle(basaltTextHeading);
		const breadcrumbsStyle = window.getComputedStyle(basaltBreadcrumbs);
		const breadcrumbAnchorStyle = breadcrumbAnchor
			? window.getComputedStyle(breadcrumbAnchor)
			: null;
		const badgeStyle = window.getComputedStyle(basaltBadge);

		const cardRect = basaltCard.getBoundingClientRect();
		const cardInputRect = basaltCardInput.getBoundingClientRect();
		const shortcutParentRect = shortcutParent.getBoundingClientRect();
		const shortcutRect = basaltCommandShortcut.getBoundingClientRect();

		return {
			host: {
				btnBoxSizing: hostBtnStyle.boxSizing,
				btnBorderStyle: hostBtnStyle.borderTopStyle,
				inputBoxSizing: hostInputStyle.boxSizing,
				textareaBoxSizing: hostTextareaStyle.boxSizing,
				tableBorderCollapse: hostTableStyle.borderCollapse,
			},
			raw: {
				btnBoxSizing: rawBtnStyle.boxSizing,
				btnBorderStyle: rawBtnStyle.borderTopStyle,
				inputBoxSizing: rawInputStyle.boxSizing,
				textareaBoxSizing: rawTextareaStyle.boxSizing,
				tableBorderCollapse: rawTableStyle.borderCollapse,
			},
			basalt: {
				serifInputFontFamily: basaltSerifInputStyle.fontFamily,
				serifInputFontFeatures: basaltSerifInputStyle.fontFeatureSettings,
				serifButtonFontFamily: basaltSerifButtonStyle.fontFamily,
				serifButtonFontFeatures: basaltSerifButtonStyle.fontFeatureSettings,
				serifMonoButtonFontFamily: basaltSerifMonoButtonStyle.fontFamily,
				fontCardFontFamily: basaltFontCardStyle.fontFamily,
				internalNativeButtonFontFamily: basaltInternalNativeButtonStyle.fontFamily,
				inputWidth: basaltInput.getBoundingClientRect().width,
				inputHeight: basaltInput.getBoundingClientRect().height,
				inputBoxSizing: basaltInputStyle.boxSizing,
				textareaWidth: basaltTextarea.getBoundingClientRect().width,
				textareaHeight: basaltTextarea.getBoundingClientRect().height,
				textareaBoxSizing: basaltTextareaStyle.boxSizing,
				btnDefaultHeight: basaltBtnDefault.getBoundingClientRect().height,
				btnDefaultBoxSizing: basaltBtnDefaultStyle.boxSizing,
				btnDefaultBorderStyle: basaltBtnDefaultStyle.borderTopStyle,
				btnOutlineBorderStyle: basaltBtnOutlineStyle.borderTopStyle,
				btnAnchorHeight: basaltBtnAnchor.getBoundingClientRect().height,
				btnAnchorTextDecoration: basaltBtnAnchorStyle.textDecorationLine,
				btnAnchorDisabledAriaDisabled: basaltBtnAnchorDisabled.getAttribute("aria-disabled"),
				btnAnchorDisabledTabIndex: basaltBtnAnchorDisabled.getAttribute("tabindex"),
				checkboxWidth: basaltCheckbox.getBoundingClientRect().width,
				checkboxHeight: basaltCheckbox.getBoundingClientRect().height,
				switchWidth: basaltSwitch.getBoundingClientRect().width,
				switchHeight: basaltSwitch.getBoundingClientRect().height,
				selectTriggerWidth: basaltSelectTrigger.getBoundingClientRect().width,
				selectTriggerHeight: basaltSelectTrigger.getBoundingClientRect().height,
				cardWidth: cardRect.width,
				cardInputRight: cardInputRect.right,
				cardRight: cardRect.right,
				cardPaddingLeft: Number.parseFloat(basaltCardStyle.paddingLeft),
				tableBorderCollapse: basaltTableStyle.borderCollapse,
				tableBorderSpacing: basaltTableStyle.borderSpacing,
				accordionTriggerHeight: basaltAccordionTrigger.getBoundingClientRect().height,
				accordionTriggerBorderStyle: basaltAccordionTriggerStyle.borderTopStyle,
				accordionTriggerFontFamily: basaltAccordionTriggerStyle.fontFamily,
				accordionContentVisible: basaltAccordionContent.getBoundingClientRect().height > 0,
				shortcutMarginLeft: basaltShortcutStyle.marginLeft,
				shortcutLetterSpacing: basaltShortcutStyle.letterSpacing,
				shortcutFontSize: basaltShortcutStyle.fontSize,
				shortcutRight: shortcutRect.right,
				shortcutParentRight: shortcutParentRect.right,
				portalInputHeight: portalInput.getBoundingClientRect().height,
				portalInputBoxSizing: portalInputStyle.boxSizing,
				portalBtnHeight: portalBtn.getBoundingClientRect().height,
				portalBtnBoxSizing: portalBtnStyle.boxSizing,
				portalBtnBorderStyle: portalBtnStyle.borderTopStyle,

				// Surface measurements
				bannerWidth: basaltBanner.getBoundingClientRect().width,
				bannerBoxSizing: bannerStyle.boxSizing,
				bannerMarginTop: bannerStyle.marginTop,
				bannerPMarginTop: bannerPStyle?.marginTop ?? "",
				bannerPMarginBottom: bannerPStyle?.marginBottom ?? "",

				emptyHeight: basaltEmpty.getBoundingClientRect().height,
				emptyP0MarginTop: emptyP0Style?.marginTop ?? "",
				emptyP0MarginBottom: emptyP0Style?.marginBottom ?? "",
				emptyP1MarginTop: emptyP1Style?.marginTop ?? "",
				emptyP1MarginBottom: emptyP1Style?.marginBottom ?? "",

				pageHeaderHeight: basaltPageHeader.getBoundingClientRect().height,
				pageHeaderH1MarginTop: pageHeaderH1Style?.marginTop ?? "",
				pageHeaderH1MarginBottom: pageHeaderH1Style?.marginBottom ?? "",
				pageHeaderPMarginTop: pageHeaderPStyle?.marginTop ?? "",
				pageHeaderPMarginBottom: pageHeaderPStyle?.marginBottom ?? "",

				dlMarginTop: dlStyle.marginTop,
				dlMarginBottom: dlStyle.marginBottom,
				ddMarginLeft: ddStyle?.marginLeft ?? "",

				codeBlockMarginTop: codeBlockStyle.marginTop,
				codeBlockMarginBottom: codeBlockStyle.marginBottom,
				codeBlockFontFamily: codeBlockStyle.fontFamily,

				textH2MarginTop: textH2Style.marginTop,
				textH2MarginBottom: textH2Style.marginBottom,
				textH2FontWeight: textH2Style.fontWeight,
				textPMarginTop: textPStyle.marginTop,
				textPMarginBottom: textPStyle.marginBottom,
				textPFontWeight: textPStyle.fontWeight,
				textHeadingFontWeight: textHeadingStyle.fontWeight,

				breadcrumbsBoxSizing: breadcrumbsStyle.boxSizing,
				breadcrumbAnchorTextDecoration: breadcrumbAnchorStyle?.textDecorationLine ?? "",

				badgeBoxSizing: badgeStyle.boxSizing,
			},
		};
	});

	// 1. In standalone mode, verify host native elements are untouched (matches un-styled iframe)
	if (mode === "standalone") {
		if (data.host.inputBoxSizing !== data.raw.inputBoxSizing) {
			throw new Error(
				`host input box-sizing leaked: ${data.host.inputBoxSizing} vs raw ${data.raw.inputBoxSizing}`,
			);
		}
		if (data.host.textareaBoxSizing !== data.raw.textareaBoxSizing) {
			throw new Error(
				`host textarea box-sizing leaked: ${data.host.textareaBoxSizing} vs raw ${data.raw.textareaBoxSizing}`,
			);
		}
		if (data.host.btnBorderStyle !== data.raw.btnBorderStyle) {
			throw new Error(
				`host button border-style leaked: ${data.host.btnBorderStyle} vs raw ${data.raw.btnBorderStyle}`,
			);
		}
		if (data.host.tableBorderCollapse !== data.raw.tableBorderCollapse) {
			throw new Error(
				`host table border-collapse leaked: ${data.host.tableBorderCollapse} vs raw ${data.raw.tableBorderCollapse}`,
			);
		}
	}

	for (const [label, family, features] of [
		["Input", data.basalt.serifInputFontFamily, data.basalt.serifInputFontFeatures],
		["Button", data.basalt.serifButtonFontFamily, data.basalt.serifButtonFontFeatures],
	] as const) {
		if (!family.includes("Inter")) {
			throw new Error(`expected ${label} to use Inter under a serif host, got ${family}`);
		}
		if (!features.includes('"cv02"')) {
			throw new Error(`expected ${label} optical features under a serif host, got ${features}`);
		}
	}
	if (!data.basalt.serifMonoButtonFontFamily.includes("JetBrains Mono")) {
		throw new Error(
			`expected caller font-basalt-mono utility to win, got ${data.basalt.serifMonoButtonFontFamily}`,
		);
	}
	if (
		!data.basalt.fontCardFontFamily.includes("Inter") ||
		data.basalt.internalNativeButtonFontFamily !== data.basalt.fontCardFontFamily
	) {
		throw new Error(
			`expected internal native descendants to inherit the Basalt root: ${JSON.stringify({ card: data.basalt.fontCardFontFamily, button: data.basalt.internalNativeButtonFontFamily })}`,
		);
	}

	// 2. Basalt Input in 320px container: exactly 320px wide, 34px tall, border-box
	if (Math.round(data.basalt.inputWidth) !== 320) {
		throw new Error(`expected Input width 320px, got ${data.basalt.inputWidth}`);
	}
	if (Math.round(data.basalt.inputHeight) !== 34) {
		throw new Error(`expected Input height 34px, got ${data.basalt.inputHeight}`);
	}
	if (data.basalt.inputBoxSizing !== "border-box") {
		throw new Error(`expected Input border-box, got ${data.basalt.inputBoxSizing}`);
	}

	// 3. Basalt Textarea: 320px wide, height >= 80px, border-box
	if (Math.round(data.basalt.textareaWidth) !== 320) {
		throw new Error(`expected Textarea width 320px, got ${data.basalt.textareaWidth}`);
	}
	if (data.basalt.textareaHeight < 80) {
		throw new Error(`expected Textarea height >= 80px, got ${data.basalt.textareaHeight}`);
	}
	if (data.basalt.textareaBoxSizing !== "border-box") {
		throw new Error(`expected Textarea border-box, got ${data.basalt.textareaBoxSizing}`);
	}

	// 4. Buttons (Default, Outline, asChild Anchor): height 34px, border-box, no UA outset border, no native anchor underline
	if (Math.round(data.basalt.btnDefaultHeight) !== 34) {
		throw new Error(`expected Button height 34px, got ${data.basalt.btnDefaultHeight}`);
	}
	if (data.basalt.btnDefaultBorderStyle === "outset") {
		throw new Error("Button has native UA outset border");
	}
	if (data.basalt.btnOutlineBorderStyle !== "solid") {
		throw new Error(
			`Outline Button should have solid border, got ${data.basalt.btnOutlineBorderStyle}`,
		);
	}
	if (Math.round(data.basalt.btnAnchorHeight) !== 34) {
		throw new Error(
			`expected asChild Anchor Button height 34px, got ${data.basalt.btnAnchorHeight}`,
		);
	}
	if (data.basalt.btnAnchorTextDecoration === "underline") {
		throw new Error("asChild Anchor Button has native underline");
	}
	if (data.basalt.btnAnchorDisabledAriaDisabled !== "true") {
		throw new Error(
			`expected disabled asChild Anchor to have aria-disabled="true", got ${data.basalt.btnAnchorDisabledAriaDisabled}`,
		);
	}
	if (data.basalt.btnAnchorDisabledTabIndex !== "-1") {
		throw new Error(
			`expected disabled asChild Anchor to have tabindex="-1", got ${data.basalt.btnAnchorDisabledTabIndex}`,
		);
	}

	// 5. Checkbox, Switch, SelectTrigger
	if (
		Math.round(data.basalt.checkboxWidth) !== 16 ||
		Math.round(data.basalt.checkboxHeight) !== 16
	) {
		throw new Error(
			`expected Checkbox 16x16, got ${data.basalt.checkboxWidth}x${data.basalt.checkboxHeight}`,
		);
	}
	if (Math.round(data.basalt.switchWidth) !== 32 || Math.round(data.basalt.switchHeight) !== 18) {
		throw new Error(
			`expected Switch 32x18, got ${data.basalt.switchWidth}x${data.basalt.switchHeight}`,
		);
	}
	if (Math.round(data.basalt.selectTriggerWidth) !== 320) {
		throw new Error(`expected SelectTrigger width 320px, got ${data.basalt.selectTriggerWidth}`);
	}
	if (Math.round(data.basalt.selectTriggerHeight) !== 34) {
		throw new Error(`expected SelectTrigger height 34px, got ${data.basalt.selectTriggerHeight}`);
	}

	// 6. Table & Card: Table preserves separate + 0 spacing; Card nested Input does not overflow Card bounds
	if (data.basalt.tableBorderCollapse !== "separate") {
		throw new Error(
			`expected Table border-collapse: separate, got ${data.basalt.tableBorderCollapse}`,
		);
	}
	if (data.basalt.tableBorderSpacing !== "0px 0px" && data.basalt.tableBorderSpacing !== "0px") {
		throw new Error(`expected Table border-spacing: 0, got ${data.basalt.tableBorderSpacing}`);
	}
	if (Math.round(data.basalt.cardWidth) !== 320) {
		throw new Error(`expected LayerCard width 320px, got ${data.basalt.cardWidth}`);
	}
	if (data.basalt.cardInputRight > data.basalt.cardRight) {
		throw new Error(
			`Card inner input overflows card: inputRight=${data.basalt.cardInputRight} > cardRight=${data.basalt.cardRight}`,
		);
	}

	// 7. Accordion trigger
	if (data.basalt.accordionTriggerBorderStyle === "outset") {
		throw new Error("AccordionTrigger has UA outset border");
	}
	if (!data.basalt.accordionContentVisible) {
		throw new Error("AccordionContent did not expand on trigger click");
	}

	// 8. CommandShortcut in flex parent: margin-left: auto pushes it to the right boundary, tracking-widest applied
	const parsedSpacing = Number.parseFloat(data.basalt.shortcutLetterSpacing);
	const parsedFontSize = Number.parseFloat(data.basalt.shortcutFontSize);
	if (!Number.isFinite(parsedSpacing) || !Number.isFinite(parsedFontSize)) {
		throw new Error(
			`CommandShortcut tracking-widest missing/invalid: letterSpacing=${data.basalt.shortcutLetterSpacing} fontSize=${data.basalt.shortcutFontSize}`,
		);
	}
	const expectedSpacing = parsedFontSize * 0.1;
	if (Math.abs(parsedSpacing - expectedSpacing) > 0.1) {
		throw new Error(
			`expected CommandShortcut tracking-widest (~${expectedSpacing}px), got ${parsedSpacing}px (letterSpacing=${data.basalt.shortcutLetterSpacing})`,
		);
	}
	if (Math.abs(data.basalt.shortcutRight - data.basalt.shortcutParentRight) > 2) {
		throw new Error(
			`CommandShortcut ml-auto did not push to right edge: shortcutRight=${data.basalt.shortcutRight} parentRight=${data.basalt.shortcutParentRight}`,
		);
	}

	// 9. Portal Content (Dialog): Portal Input and Button have proper height and border-box
	if (Math.round(data.basalt.portalInputHeight) !== 34) {
		throw new Error(`expected Portal Input height 34px, got ${data.basalt.portalInputHeight}`);
	}
	if (data.basalt.portalInputBoxSizing !== "border-box") {
		throw new Error(`expected Portal Input border-box, got ${data.basalt.portalInputBoxSizing}`);
	}
	if (Math.round(data.basalt.portalBtnHeight) !== 34) {
		throw new Error(`expected Portal Button height 34px, got ${data.basalt.portalBtnHeight}`);
	}
	if (data.basalt.portalBtnBorderStyle === "outset") {
		throw new Error("Portal Button has native UA outset border");
	}

	// 10. Surface Regressions: Banner, Empty, PageHeader, DescriptionList, CodeBlock, Text, Breadcrumbs, Badge
	// Banner: 320px in 320px container, border-box, title p has no UA margin top
	if (Math.round(data.basalt.bannerWidth) !== 320) {
		throw new Error(`expected Banner width 320px, got ${data.basalt.bannerWidth}`);
	}
	if (data.basalt.bannerBoxSizing !== "border-box") {
		throw new Error(`expected Banner border-box, got ${data.basalt.bannerBoxSizing}`);
	}
	if (data.basalt.bannerPMarginTop !== "0px") {
		throw new Error(`expected Banner p margin-top 0px, got ${data.basalt.bannerPMarginTop}`);
	}

	// Empty (default md size) includes lg vertical padding, two text lines, and content gap.
	if (data.basalt.emptyHeight < 90 || data.basalt.emptyHeight > 98) {
		throw new Error(`expected natural Empty height 90-98px, got ${data.basalt.emptyHeight}`);
	}
	if (data.basalt.emptyP0MarginTop !== "0px" || data.basalt.emptyP0MarginBottom !== "0px") {
		throw new Error(
			`expected Empty title p margin 0px, got ${data.basalt.emptyP0MarginTop}/${data.basalt.emptyP0MarginBottom}`,
		);
	}

	// PageHeader: height <= 62px (not 80px from UA margins), h1/p margin reset
	if (data.basalt.pageHeaderHeight > 62) {
		throw new Error(`expected PageHeader height <= 62px, got ${data.basalt.pageHeaderHeight}`);
	}
	if (data.basalt.pageHeaderPMarginTop !== "0px" || data.basalt.pageHeaderPMarginBottom !== "0px") {
		throw new Error(
			`expected PageHeader description p margin 0px, got ${data.basalt.pageHeaderPMarginTop}/${data.basalt.pageHeaderPMarginBottom}`,
		);
	}

	// DescriptionList: dl margin 0px, dd margin-left 0px (not 40px UA indent)
	if (data.basalt.dlMarginTop !== "0px" || data.basalt.dlMarginBottom !== "0px") {
		throw new Error(
			`expected dl margin 0px, got ${data.basalt.dlMarginTop}/${data.basalt.dlMarginBottom}`,
		);
	}
	if (data.basalt.ddMarginLeft !== "0px") {
		throw new Error(`expected dd margin-left 0px, got ${data.basalt.ddMarginLeft}`);
	}

	// CodeBlock: package mono typography and pre margin 0px
	if (!data.basalt.codeBlockFontFamily.includes("JetBrains Mono")) {
		throw new Error(`expected CodeBlock JetBrains Mono, got ${data.basalt.codeBlockFontFamily}`);
	}
	if (data.basalt.codeBlockMarginTop !== "0px" || data.basalt.codeBlockMarginBottom !== "0px") {
		throw new Error(
			`expected CodeBlock pre margin 0px, got ${data.basalt.codeBlockMarginTop}/${data.basalt.codeBlockMarginBottom}`,
		);
	}

	// Text: h2 & p margin reset to 0px, Text as="h2" with default body variant inherits body font-weight (400), while variant="heading" applies font-semibold (600)
	if (data.basalt.textH2MarginTop !== "0px" || data.basalt.textH2MarginBottom !== "0px") {
		throw new Error(
			`expected Text h2 margin 0px, got ${data.basalt.textH2MarginTop}/${data.basalt.textH2MarginBottom}`,
		);
	}
	if (data.basalt.textPMarginTop !== "0px" || data.basalt.textPMarginBottom !== "0px") {
		throw new Error(
			`expected Text p margin 0px, got ${data.basalt.textPMarginTop}/${data.basalt.textPMarginBottom}`,
		);
	}
	if (data.basalt.textH2FontWeight !== data.basalt.textPFontWeight) {
		throw new Error(
			`expected Text as="h2" font-weight to match body p (${data.basalt.textPFontWeight}), got ${data.basalt.textH2FontWeight}`,
		);
	}
	if (data.basalt.textHeadingFontWeight !== "600" && data.basalt.textHeadingFontWeight !== "bold") {
		throw new Error(
			`expected Text variant="heading" font-weight 600, got ${data.basalt.textHeadingFontWeight}`,
		);
	}

	// Breadcrumbs & Badge: border-box and link text-decoration reset
	if (data.basalt.breadcrumbsBoxSizing !== "border-box") {
		throw new Error(`expected Breadcrumbs border-box, got ${data.basalt.breadcrumbsBoxSizing}`);
	}
	if (data.basalt.badgeBoxSizing !== "border-box") {
		throw new Error(`expected Badge border-box, got ${data.basalt.badgeBoxSizing}`);
	}
	if (data.basalt.breadcrumbAnchorTextDecoration === "underline") {
		throw new Error(
			`expected Breadcrumb anchor text-decoration none, got ${data.basalt.breadcrumbAnchorTextDecoration}`,
		);
	}

	return data;
}
