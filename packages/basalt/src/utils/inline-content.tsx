import * as React from "react";

const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;

function flattenChildren(children: React.ReactNode): React.ReactNode[] {
	const result: React.ReactNode[] = [];
	React.Children.forEach(children, (child) => {
		if (child == null || typeof child === "boolean") return;
		if (
			React.isValidElement<{ children?: React.ReactNode }>(child) &&
			child.type === React.Fragment
		) {
			result.push(...flattenChildren(child.props.children));
			return;
		}
		result.push(child);
	});
	return result;
}

/**
 * Wraps plain text/number runs in `<span data-slot="label">` whenever an element sibling
 * (such as an icon) is present or the run contains CJK ideographs.
 *
 * - Prevents CSS `:has(> svg:first-child / :last-child)` from mistaking a lone icon
 *   alongside raw text for both first and last child.
 * - Gives CJK runs a real flex item so `text-box-trim` can optically center them without
 *   disturbing Latin labels or existing text-only test queries.
 */
export function wrapInlineControlLabels(
	children: React.ReactNode,
	options?: { hasElementSibling?: boolean },
): React.ReactNode {
	const flat = flattenChildren(children);
	const hasElement =
		Boolean(options?.hasElementSibling) || flat.some((child) => React.isValidElement(child));
	const hasText = flat.some(
		(child) => (typeof child === "string" && child.trim().length > 0) || typeof child === "number",
	);
	const hasCjk = flat.some((child) => typeof child === "string" && CJK_RE.test(child));

	if (!hasText || (!hasElement && !hasCjk)) {
		return children;
	}

	const output: React.ReactNode[] = [];
	let textRun: (string | number)[] = [];
	let runIndex = 0;

	const flushText = () => {
		if (textRun.length === 0) return;
		const joined = textRun.join("");
		textRun = [];
		const trimmed = joined.trim();
		if (trimmed.length === 0) {
			output.push(joined);
			return;
		}
		const hasLeadingSpace = /^\s/.test(joined);
		const hasTrailingSpace = /\s$/.test(joined);
		const isCjk = CJK_RE.test(trimmed);
		if (hasLeadingSpace) output.push(" ");
		output.push(
			<span
				key={`__basalt-label-${runIndex++}`}
				data-slot="label"
				data-cjk={isCjk ? "true" : undefined}
			>
				{trimmed}
			</span>,
		);
		if (hasTrailingSpace) output.push(" ");
	};

	for (const child of flat) {
		if (typeof child === "string" || typeof child === "number") {
			textRun.push(child);
		} else {
			flushText();
			output.push(child);
		}
	}
	flushText();

	return output;
}
