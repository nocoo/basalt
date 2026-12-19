import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const coverageFloors = {
	lines: 90,
	functions: 90,
} as const;

const SOURCE_PATTERNS = [
	/^src\/models\/.+\.ts$/,
	/^src\/viewmodels\/.+\.ts$/,
	/^src\/lib\/.+\.ts$/,
	/^packages\/basalt\/src\/.+\.(?:ts|tsx)$/,
];

const EXCLUDE_PATTERNS = [
	/\.test\.(?:ts|tsx)$/,
	/\.d\.ts$/,
	/(?:^|\/)index\.ts$/,
	/^src\/models\/types\.ts$/,
];

/**
 * The project reports percentages with two decimals, truncated towards zero.
 * The same rule is used by the coverage merger, so a report and the counts it
 * was derived from always agree.
 */
export function coveragePercent(covered: number, total: number): number {
	if (total <= 0) return 100;
	return Math.floor((covered / total) * 10_000) / 100;
}

function normalizeRecordPath(rawPath: string, root: string): string {
	const normalizedRoot = resolve(root).replaceAll("\\", "/").replace(/\/$/, "");
	let candidate = rawPath.trim().replaceAll("\\", "/");
	if (candidate.startsWith(`${normalizedRoot}/`)) {
		candidate = candidate.slice(normalizedRoot.length + 1);
	}
	return candidate.replace(/^\.\//, "");
}

function matchesScope(filePath: string): boolean {
	return (
		SOURCE_PATTERNS.some((pattern) => pattern.test(filePath)) &&
		!EXCLUDE_PATTERNS.some((pattern) => pattern.test(filePath))
	);
}

function readCount(record: string, key: "LF" | "LH" | "FNF" | "FNH"): number | undefined {
	const match = new RegExp(`^${key}:(-?\\d+)$`, "m").exec(record);
	if (!match) return undefined;
	return Number(match[1]);
}

export function verifyCoverageReports(root: string): void {
	const lcovPath = resolve(root, "coverage/lcov.info");
	if (!existsSync(lcovPath)) {
		throw new Error("coverage: coverage/lcov.info is required");
	}

	const lcov = readFileSync(lcovPath, "utf8");
	const records = lcov.split(/\bend_of_record\b/);
	const seen = new Set<string>();
	const failures: string[] = [];
	const totals = {
		lines: { covered: 0, total: 0 },
		functions: { covered: 0, total: 0 },
	};

	for (const record of records) {
		const sfMatch = /^SF:(.+)$/m.exec(record);
		if (!sfMatch?.[1]) continue;
		const filePath = normalizeRecordPath(sfMatch[1], root);
		if (!matchesScope(filePath)) continue;
		if (seen.has(filePath)) {
			failures.push(`duplicate LCOV record for ${filePath}`);
			continue;
		}
		seen.add(filePath);

		const lf = readCount(record, "LF");
		const lh = readCount(record, "LH");
		const fnf = readCount(record, "FNF");
		const fnh = readCount(record, "FNH");
		if (lf === undefined || lh === undefined || fnf === undefined || fnh === undefined) {
			failures.push(`incomplete LCOV counts for ${filePath}`);
			continue;
		}
		if (lh < 0 || lf < 0 || fnh < 0 || fnf < 0) {
			failures.push(`negative LCOV count for ${filePath}`);
			continue;
		}
		if (lh > lf || fnh > fnf) {
			failures.push(`covered LCOV count exceeds total for ${filePath}`);
			continue;
		}
		totals.lines.total += lf;
		totals.lines.covered += lh;
		totals.functions.total += fnf;
		totals.functions.covered += fnh;
	}

	if (seen.size === 0) {
		failures.push("no in-scope files found in coverage/lcov.info");
	}

	for (const [metric, floor] of Object.entries(coverageFloors) as Array<
		[keyof typeof coverageFloors, number]
	>) {
		const { covered, total } = totals[metric];
		if (total <= 0) {
			failures.push(`coverage ${metric} total ${total} is not a positive count`);
			continue;
		}
		const computed = coveragePercent(covered, total);
		if (computed < floor) {
			failures.push(`coverage ${metric} ${computed}% is below ${floor}%`);
		}
	}

	if (failures.length > 0) {
		throw new Error(`coverage: ${failures.join("; ")}`);
	}
}

if (import.meta.main) {
	try {
		verifyCoverageReports(process.cwd());
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		process.exit(1);
	}
}
