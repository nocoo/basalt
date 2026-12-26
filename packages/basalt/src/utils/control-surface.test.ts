import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
	CONTROL_SURFACE_CLASS,
	controlSurfaceClass,
	SELECT_TRIGGER_CHEVRON_CLASS,
	selectTriggerClass,
} from "./control-surface";

const pkgRoot = "packages/basalt";
const CONSUMERS = [
	"src/components/input.tsx",
	"src/components/textarea.tsx",
	"src/components/input-group.tsx",
	"src/components/clipboard-text.tsx",
	"src/components/code.tsx",
	"src/components/pagination.tsx",
] as const;

const PICKER_TRIGGERS = [
	"src/components/select.tsx",
	"src/components/multi-select.tsx",
	"src/components/date-picker.tsx",
	"src/components/icon-picker.tsx",
] as const;

function sourceOf(file: string) {
	return readFileSync(path.join(pkgRoot, file), "utf8");
}

describe("control surface", () => {
	it("is the shared class truth", () => {
		expect(CONTROL_SURFACE_CLASS).toBe(
			"basalt-ui rounded-basalt-md border border-basalt-input bg-basalt-control shadow-basalt-control transition-[border-color,box-shadow,background-color] basalt-motion hover:border-basalt-input-hover",
		);
		expect(controlSurfaceClass("h-9").split(/\s+/)).toEqual(
			expect.arrayContaining([...CONTROL_SURFACE_CLASS.split(/\s+/), "h-9"]),
		);
		expect(selectTriggerClass().split(/\s+/)).toEqual(
			expect.arrayContaining([
				...CONTROL_SURFACE_CLASS.split(/\s+/),
				"basalt-action",
				"basalt-focus",
				"basalt-field-focus",
			]),
		);
		expect(selectTriggerClass({ size: "sm", className: "extra" }).split(/\s+/)).toEqual(
			expect.arrayContaining([
				...CONTROL_SURFACE_CLASS.split(/\s+/).filter((token) => token !== "rounded-basalt-md"),
				"rounded-basalt-sm",
				"basalt-action",
				"basalt-action-sm",
				"basalt-focus",
				"basalt-field-focus",
				"extra",
			]),
		);
		expect(SELECT_TRIGGER_CHEVRON_CLASS).toContain("group-data-[state=open]/select:rotate-180");
	});

	it.each(PICKER_TRIGGERS)("%s calls shared selectTriggerClass", (file) => {
		const source = sourceOf(file);
		expect(source).toContain('from "../utils/control-surface"');
		expect(source).toContain("selectTriggerClass(");
		expect(source).toContain("SELECT_TRIGGER_CHEVRON_CLASS");
	});

	it("lives in utils, outside the components export wildcard", () => {
		expect(existsSync(path.join(pkgRoot, "src/utils/control-surface.ts"))).toBe(true);
		expect(existsSync(path.join(pkgRoot, "src/components/control-surface.ts"))).toBe(false);
		const pkg = JSON.parse(readFileSync(path.join(pkgRoot, "package.json"), "utf8")) as {
			exports: Record<string, unknown>;
		};
		expect(Object.keys(pkg.exports).some((key) => key.includes("utils"))).toBe(false);
	});

	it.each(CONSUMERS)("%s imports and calls the shared helper", (file) => {
		const source = sourceOf(file);
		expect(source).toContain('from "../utils/control-surface"');
		expect(source).toContain("controlSurfaceClass(");
	});

	it("does not restyle inline Code with the shared surface", () => {
		const source = sourceOf("src/components/code.tsx");
		const inline = source.slice(
			source.indexOf("export function Code("),
			source.indexOf("export function CodeBlock"),
		);
		const block = source.slice(
			source.indexOf("export function CodeBlock"),
			source.indexOf("export function CodeHighlighted"),
		);
		const highlighted = source.slice(source.indexOf("export function CodeHighlighted"));
		expect(inline).not.toContain("controlSurfaceClass");
		expect(inline).toContain("text-basalt-sm");
		expect(block).toContain("<CodePanel");
		expect(highlighted).toContain("<CodePanel");
		expect(highlighted).toContain("controlSurfaceClass(");
		expect(highlighted).toContain("text-basalt-md");
	});

	it("does not apply the shared surface to Collapsible", () => {
		const source = sourceOf("src/components/collapsible.tsx");
		expect(source).not.toContain("control-surface");
		expect(source).toContain("text-basalt-base");
		expect(source).not.toContain("text-basalt-lg");
	});

	it.skipIf(!existsSync(path.join(pkgRoot, "dist/utils/control-surface.js")))(
		"is not published on components/* and is blocked by package exports",
		() => {
			expect(existsSync(path.join(pkgRoot, "dist/components/control-surface.js"))).toBe(false);
			expect(existsSync(path.join(pkgRoot, "dist/components/control-surface.d.ts"))).toBe(false);
			expect(existsSync(path.join(pkgRoot, "dist/utils/control-surface.js"))).toBe(true);
			expect(existsSync(path.join(pkgRoot, "dist/utils/control-surface.d.ts"))).toBe(true);

			const result = spawnSync(
				"node",
				[
					"--input-type=module",
					"-e",
					`const specs = [
  "@nocoo/basalt/components/control-surface",
  "@nocoo/basalt/utils/control-surface",
];
for (const spec of specs) {
  try {
    await import(spec);
    console.error("imported " + spec);
    process.exit(2);
  } catch (error) {
    console.log(spec + " " + (error.code ?? error.message));
  }
}
`,
				],
				{ cwd: pkgRoot, encoding: "utf8" },
			);
			expect(result.status, result.stderr).toBe(0);
			expect(result.stdout).toContain("ERR_MODULE_NOT_FOUND");
			expect(result.stdout).toContain("ERR_PACKAGE_PATH_NOT_EXPORTED");
			expect(result.stdout).toContain("@nocoo/basalt/components/control-surface");
			expect(result.stdout).toContain("@nocoo/basalt/utils/control-surface");
			expect(result.stdout).not.toContain("imported ");
		},
	);
});
