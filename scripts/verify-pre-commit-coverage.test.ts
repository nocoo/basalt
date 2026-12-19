import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { verifyCoverageReports } from "./verify-pre-commit-coverage";

interface RecordEntry {
	file: string;
	lf?: number;
	lh?: number;
	fnf?: number;
	fnh?: number;
}

function lcov(entries: RecordEntry[]): string {
	return entries
		.map((entry) => {
			const lines = ["TN:", `SF:${entry.file}`];
			if (entry.fnf !== undefined) lines.push(`FNF:${entry.fnf}`);
			if (entry.fnh !== undefined) lines.push(`FNH:${entry.fnh}`);
			if (entry.lf !== undefined) lines.push(`LF:${entry.lf}`);
			if (entry.lh !== undefined) lines.push(`LH:${entry.lh}`);
			lines.push("end_of_record");
			return lines.join("\n");
		})
		.join("\n");
}

function writeLcov(root: string, content: string): void {
	mkdirSync(join(root, "coverage"), { recursive: true });
	writeFileSync(join(root, "coverage/lcov.info"), content, "utf8");
}

describe("verifyCoverageReports", () => {
	it("requires lcov.info and enforces 90% lines and functions floors", () => {
		const root = mkdtempSync(join(tmpdir(), "basalt-cov-verify-"));
		try {
			expect(() => verifyCoverageReports(root)).toThrow(/required/);

			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 100, lh: 89, fnf: 100, fnh: 100 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/coverage lines 89% is below 90%/);

			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 100, lh: 100, fnf: 100, fnh: 89 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/coverage functions 89% is below 90%/);

			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 100, lh: 90, fnf: 100, fnh: 90 }]));
			expect(() => verifyCoverageReports(root)).not.toThrow();
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});

	it("scopes totals to quality-slots source and exclude globs", () => {
		const root = mkdtempSync(join(tmpdir(), "basalt-cov-verify-"));
		try {
			writeLcov(
				root,
				lcov([
					{ file: `${root}/src/models/item.ts`, lf: 50, lh: 50, fnf: 10, fnh: 10 },
					{ file: "./src/viewmodels/item.ts", lf: 50, lh: 45, fnf: 10, fnh: 9 },
					{ file: "packages/basalt/src/components/button.tsx", lf: 10, lh: 10, fnf: 2, fnh: 2 },
					{ file: "src/pages/ignored.tsx", lf: 1000, lh: 0, fnf: 100, fnh: 0 },
					{ file: "src/models/types.ts", lf: 100, lh: 0, fnf: 10, fnh: 0 },
					{ file: "packages/basalt/src/index.ts", lf: 100, lh: 0, fnf: 10, fnh: 0 },
					{ file: "src/lib/foo.test.ts", lf: 100, lh: 0, fnf: 10, fnh: 0 },
					{ file: "src/lib/bar.d.ts", lf: 100, lh: 0, fnf: 10, fnh: 0 },
				]),
			);
			expect(() => verifyCoverageReports(root)).not.toThrow();

			writeLcov(root, lcov([{ file: "src/pages/ignored.tsx", lf: 10, lh: 10, fnf: 1, fnh: 1 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/no in-scope files/);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});

	it("rejects malformed, duplicate, or out-of-range in-scope records", () => {
		const root = mkdtempSync(join(tmpdir(), "basalt-cov-verify-"));
		try {
			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 10, lh: 10 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/incomplete LCOV counts/);

			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 10, lh: 11, fnf: 1, fnh: 1 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/exceeds total/);

			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 10, lh: -1, fnf: 1, fnh: 1 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/negative LCOV count/);

			writeLcov(
				root,
				lcov([
					{ file: "src/lib/a.ts", lf: 10, lh: 10, fnf: 1, fnh: 1 },
					{ file: "./src/lib/a.ts", lf: 10, lh: 10, fnf: 1, fnh: 1 },
				]),
			);
			expect(() => verifyCoverageReports(root)).toThrow(/duplicate LCOV record/);

			writeLcov(root, lcov([{ file: "src/lib/a.ts", lf: 0, lh: 0, fnf: 0, fnh: 0 }]));
			expect(() => verifyCoverageReports(root)).toThrow(/total 0 is not a positive count/);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});

	it("accepts the real project totals", () => {
		const root = mkdtempSync(join(tmpdir(), "basalt-cov-verify-"));
		try {
			writeLcov(
				root,
				lcov([
					{
						file: "src/lib/runtime.ts",
						lf: 14705,
						lh: 14591,
						fnf: 1053,
						fnh: 1041,
					},
				]),
			);
			expect(() => verifyCoverageReports(root)).not.toThrow();
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
});
