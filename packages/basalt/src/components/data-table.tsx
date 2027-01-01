import {
	type CSSProperties,
	type ReactNode,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cn } from "../utils/cn";
import { CircleAlert } from "../utils/internal-icons";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Empty } from "./empty";
import { Pagination } from "./pagination";
import { Skeleton } from "./skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	TableSortableHeader,
	type TableTextAlign,
} from "./table";

export type DataTableEdge = "inset" | "attached";

function attachedEdge(edge: DataTableEdge | undefined, index: number, count: number) {
	if (edge !== "attached") return;
	return cn(index === 0 && "ps-basalt-table-edge", index === count - 1 && "pe-basalt-table-edge");
}

export type DataTableColumn<T> = {
	id: string;
	header: string;
	accessor: (row: T) => ReactNode;
	sortValue?: (row: T) => string | number | bigint;
	filterValue?: (row: T) => string | number | bigint;
	/** Rich header content; header remains the plain text accessible name. */
	headerContent?: ReactNode;
	/** Whether the header changes sorting. @default true */
	sortable?: boolean;
	/** Preferred and minimum column width; narrow viewports scroll instead of squeezing it. */
	width?: CSSProperties["width"];
	/** Allow multiline cell content. Default false keeps dense records on one line. */
	wrap?: boolean;
	/** Classes applied to the header cell. */
	headerClassName?: string;
	/** Classes applied to each data cell. */
	cellClassName?: string;
	/** Logical header and cell alignment. Omitted cells inherit from the table. */
	textAlign?: TableTextAlign;
};

export type DataTableSort = { id: string; dir: "asc" | "desc" };

function rank(value: unknown): number {
	if (value === Number.NEGATIVE_INFINITY) {
		return 0;
	}
	if (typeof value === "bigint" || (typeof value === "number" && Number.isFinite(value))) {
		return 1;
	}
	if (value === Number.POSITIVE_INFINITY) {
		return 2;
	}
	if (typeof value === "number") {
		return 3;
	}
	if (typeof value === "string") {
		return 4;
	}
	return 5;
}

function compareUnknown(left: unknown, right: unknown): number {
	const leftRank = rank(left);
	const rightRank = rank(right);
	if (leftRank !== rightRank) {
		return leftRank - rightRank;
	}
	if (leftRank === 1) {
		const a = left as number | bigint;
		const b = right as number | bigint;
		return a < b ? -1 : a > b ? 1 : 0;
	}
	const leftStr = String(left);
	const rightStr = String(right);
	return leftStr < rightStr ? -1 : leftStr > rightStr ? 1 : 0;
}

function primitiveKey(
	row: unknown,
	index: number,
	symbols: Map<symbol, string>,
	seq: { current: number },
): string {
	if (row === null) {
		return "prim:null";
	}
	if (row === undefined) {
		return "prim:undefined";
	}
	if (typeof row === "symbol") {
		let key = symbols.get(row);
		if (!key) {
			key = `prim:symbol:${seq.current++}`;
			symbols.set(row, key);
		}
		return key;
	}
	const type = typeof row;
	if (type === "number") {
		if (Object.is(row, -0)) {
			return "prim:number:-0";
		}
		return `prim:number:${String(row)}`;
	}
	if (type === "string" || type === "bigint" || type === "boolean") {
		return `prim:${type}:${String(row)}`;
	}
	return `prim:${index}`;
}

function isInstanceKey(key: string) {
	return key.startsWith("dup:") || key.startsWith("gen:");
}

function isRefRow(row: unknown): row is object {
	return typeof row === "function" || (typeof row === "object" && row !== null);
}

function filterSource<T>(column: DataTableColumn<T>, row: T): string {
	if (column.filterValue) {
		return String(column.filterValue(row));
	}
	if (column.sortValue) {
		return String(column.sortValue(row));
	}
	const rendered = column.accessor(row);
	if (
		typeof rendered === "string" ||
		typeof rendered === "number" ||
		typeof rendered === "bigint"
	) {
		return String(rendered);
	}
	return "";
}

function publicSelectId<T>(
	row: T,
	index: number,
	key: string,
	getRowId?: (row: T, index: number) => string,
): string {
	const requested = getRowId?.(row, index);
	if (requested !== undefined) {
		return requested;
	}
	if (isRefRow(row) && "id" in row && row.id != null) {
		return String(row.id);
	}
	return key;
}

export type DataTableProps<T = unknown> = {
	/**
	 * Rows to render.
	 */
	data: T[];
	/**
	 * Column descriptors.
	 */
	columns: DataTableColumn<T>[];
	/**
	 * Filter query matched against column values.
	 * @default ""
	 */
	filter?: string;
	/**
	 * Replace rows with a loading placeholder.
	 * @default false
	 */
	loading?: boolean;
	/**
	 * Copy shown when no rows remain after filtering.
	 * @default "No results"
	 */
	empty?: ReactNode;
	/**
	 * Controlled selected row ids.
	 */
	selected?: string[];
	/**
	 * Uncontrolled initial selected row ids.
	 */
	defaultSelected?: string[];
	/**
	 * Called when selected row ids change.
	 */
	onSelectedChange?: (ids: string[]) => void;
	/**
	 * Allow more than one selected row.
	 * @default false
	 */
	multiple?: boolean;
	/**
	 * Controlled 1-based page. Used with pageSize.
	 */
	page?: number;
	/**
	 * Uncontrolled initial page.
	 * @default 1
	 */
	defaultPage?: number;
	/**
	 * Rows per page. Omit to show every row.
	 */
	pageSize?: number;
	/**
	 * Called when the page changes.
	 */
	onPageChange?: (page: number) => void;
	/**
	 * Stable id for a row.
	 */
	getRowId?: (row: T, index: number) => string;
	/**
	 * Additional classes for the table.
	 */
	className?: string;
	/** Bound the local scroll region; column headers stay visible while scrolling. */
	maxHeight?: CSSProperties["maxHeight"];
	/** Show display-order row numbers, continuous across pages. @default false */
	rowNumbers?: boolean;
	/** Controlled sorting. null explicitly disables sorting. */
	sort?: DataTableSort | null;
	/** Initial sorting for uncontrolled usage. @default null */
	defaultSort?: DataTableSort | null;
	/** Reports header sorting requests. Controlled values change only when the caller accepts. */
	onSortChange?: (sort: DataTableSort | null) => void;
	/** Caller supplies sorted rows; headers only report requests. @default false */
	manualSorting?: boolean;
	/** Caller supplies the current page; rows are never sliced again. Use stable row IDs across pages. @default false */
	manualPagination?: boolean;
	/** Caller supplies filtered rows; filter is not applied locally. @default false */
	manualFiltering?: boolean;
	/** Total matching row count in manualPagination mode; defaults to data.length. */
	total?: number;
	/** Error content replacing rows after loading finishes. */
	error?: ReactNode;
	/** Optional retry action for an error. The caller owns the request. */
	onRetry?: () => void;
	/** Retry button text. @default "Try again" */
	retryLabel?: string;
	/** Accessible table name. @default "Data table" */
	"aria-label"?: string;
	/** ID of additional table instructions or summary. */
	"aria-describedby"?: string;
	/** Direct-card rails on the first and last display columns. @default "inset" */
	edge?: DataTableEdge;
	/** Row density. @default "default" */
	density?: "default" | "compact";
};

export function DataTable<T>({
	data,
	columns,
	filter = "",
	loading = false,
	empty = "No results",
	selected,
	defaultSelected,
	onSelectedChange,
	multiple = false,
	page,
	defaultPage = 1,
	pageSize,
	onPageChange,
	getRowId,
	className,
	maxHeight,
	rowNumbers = false,
	sort: controlledSort,
	defaultSort = null,
	onSortChange,
	manualSorting = false,
	manualPagination = false,
	manualFiltering = false,
	total,
	error,
	onRetry,
	retryLabel = "Try again",
	"aria-label": ariaLabel = "Data table",
	"aria-describedby": ariaDescribedBy,
	edge,
	density = "default",
}: DataTableProps<T>) {
	const [uncontrolledSort, setUncontrolledSort] = useState<DataTableSort | null>(defaultSort);
	const sort = controlledSort === undefined ? uncontrolledSort : controlledSort;
	const requestSort = (next: DataTableSort) => {
		if (controlledSort === undefined) setUncontrolledSort(next);
		onSortChange?.(next);
	};
	const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>(defaultSelected ?? []);
	const [uncontrolledPage, setUncontrolledPage] = useState(defaultPage);
	const rowIds = useRef(new WeakMap<object, string>());
	const rowSeq = useRef(0);
	const assignedKeys = useRef(new WeakMap<object, string[]>());
	const lastOwner = useRef(new Map<string, object>());
	const lastKeyByCanonical = useRef(new Map<string, string>());
	const lastDupsByCanonical = useRef(new Map<string, string[]>());
	const symbolKeys = useRef(new Map<symbol, string>());
	const query = filter.trim().toLowerCase();

	const keyedState = useMemo(() => {
		const identityOf = (row: object) => {
			let stored = rowIds.current.get(row);
			if (!stored) {
				stored = `basalt-row-${rowSeq.current++}`;
				rowIds.current.set(row, stored);
			}
			return stored;
		};
		const canonicalOf = (row: T, index: number) => {
			const requested = getRowId?.(row, index);
			if (requested !== undefined) {
				return `get:${requested}`;
			}
			if (isRefRow(row) && "id" in row) {
				const raw = (row as { id: unknown }).id;
				if (raw != null) {
					return `id:${String(raw)}`;
				}
			}
		};
		const used = new Set<string>();
		const nextLastKey = new Map<string, string>();
		const nextDups = new Map<string, string[]>();
		const nextAssigned = new Map<object, string[]>();
		const nextOwner = new Map<string, object>();
		const rememberKey = (row: T, index: number, key: string, objectRow: object | null) => {
			if (!objectRow) {
				return;
			}
			const list = nextAssigned.get(objectRow) ?? [];
			list.push(key);
			nextAssigned.set(objectRow, list);
			nextOwner.set(key, objectRow);
			const canonical = canonicalOf(row, index);
			if (!canonical) {
				return;
			}
			nextLastKey.set(canonical, key);
			if (isInstanceKey(key)) {
				const dups = nextDups.get(canonical) ?? [];
				dups.push(key);
				nextDups.set(canonical, dups);
			}
		};
		const counts = new WeakMap<object, number>();
		const pending = data.map((row, index) => {
			const objectRow = isRefRow(row) ? row : null;
			const occurrence = objectRow ? (counts.get(objectRow) ?? 0) : 0;
			if (objectRow) {
				counts.set(objectRow, occurrence + 1);
			}
			return {
				row,
				index,
				occurrence,
				key: undefined as string | undefined,
			};
		});
		for (const item of pending) {
			const objectRow = isRefRow(item.row) ? item.row : null;
			if (!objectRow) {
				continue;
			}
			const previous = assignedKeys.current.get(objectRow)?.[item.occurrence];
			if (!previous || used.has(previous)) {
				continue;
			}
			if (lastOwner.current.get(previous) === objectRow) {
				item.key = previous;
				used.add(previous);
			}
		}
		const keyed = pending.map(({ row, index, occurrence, key: reserved }) => {
			const objectRow = isRefRow(row) ? row : null;
			if (reserved) {
				rememberKey(row, index, reserved, objectRow);
				return {
					row,
					key: reserved,
					selectId: publicSelectId(row, index, reserved, getRowId),
				};
			}
			const isRepeat = occurrence > 0;
			let key: string | undefined;
			const requested = canonicalOf(row, index);
			if (requested) {
				key = requested;
			}
			if (objectRow) {
				const stored = identityOf(objectRow);
				if (!key) {
					key = isRepeat ? `gen:${stored}#${occurrence}` : `gen:${stored}`;
				} else if (used.has(key) || isRepeat) {
					const reused = (lastDupsByCanonical.current.get(key) ?? []).find(
						(candidate) => !used.has(candidate),
					);
					key = reused ?? (isRepeat ? `dup:${stored}#${occurrence}` : `dup:${stored}`);
				} else {
					const inherited = lastKeyByCanonical.current.get(key);
					if (inherited && !used.has(inherited) && isInstanceKey(inherited)) {
						key = inherited;
					}
				}
			}
			key = key ?? primitiveKey(row, index, symbolKeys.current, rowSeq);
			if (used.has(key)) {
				let n = 0;
				let candidate = `occ:${key}#${n}`;
				while (used.has(candidate)) {
					n += 1;
					candidate = `occ:${key}#${n}`;
				}
				key = candidate;
			}
			used.add(key);
			rememberKey(row, index, key, objectRow);
			return { row, key, selectId: publicSelectId(row, index, key, getRowId) };
		});
		return {
			rows: keyed,
			assigned: nextAssigned,
			owner: nextOwner,
			lastKey: nextLastKey,
			dups: nextDups,
		};
	}, [data, getRowId]);

	useLayoutEffect(() => {
		for (const [objectRow, keys] of keyedState.assigned) {
			assignedKeys.current.set(objectRow, keys);
		}
		lastOwner.current = keyedState.owner;
		lastKeyByCanonical.current = keyedState.lastKey;
		lastDupsByCanonical.current = keyedState.dups;
	}, [keyedState]);

	const filteredRows = useMemo(() => {
		if (!query || manualFiltering) {
			return keyedState.rows;
		}
		return keyedState.rows.filter(({ row }) =>
			columns.some((column) => filterSource(column, row).toLowerCase().includes(query)),
		);
	}, [keyedState.rows, columns, query, manualFiltering]);

	const sortedRows = useMemo(() => {
		if (!sort || manualSorting) {
			return filteredRows;
		}
		const column = columns.find((item) => item.id === sort.id);
		if (!column) {
			return filteredRows;
		}
		return filteredRows
			.map((item) => ({
				item,
				sortKey: column.sortValue?.(item.row) ?? column.accessor(item.row),
			}))
			.sort((a, b) => {
				const cmp = compareUnknown(a.sortKey, b.sortKey);
				return sort.dir === "asc" ? cmp : -cmp;
			})
			.map((entry) => entry.item);
	}, [filteredRows, columns, sort, manualSorting]);

	const selectable =
		selected !== undefined || defaultSelected !== undefined || onSelectedChange !== undefined;
	const selectedIds = selected ?? uncontrolledSelected;
	const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
	const setSelectedIds = useCallback(
		(next: string[]) => {
			if (selected === undefined) {
				setUncontrolledSelected(next);
			}
			onSelectedChange?.(next);
		},
		[onSelectedChange, selected],
	);
	const rowCount = manualPagination && total !== undefined ? Math.max(0, total) : sortedRows.length;
	const pageCount = pageSize && pageSize > 0 ? Math.max(1, Math.ceil(rowCount / pageSize)) : 1;
	const resolvedPage = Math.min(pageCount, Math.max(1, page ?? uncontrolledPage));
	const setResolvedPage = useCallback(
		(next: number) => {
			if (page === undefined) {
				setUncontrolledPage(next);
			}
			onPageChange?.(next);
		},
		[onPageChange, page],
	);
	const lastCorrection = useRef<string | null>(null);
	useEffect(() => {
		const requested = page ?? uncontrolledPage;
		if (requested === resolvedPage || loading) {
			lastCorrection.current = null;
			return;
		}
		const correction = `${requested}:${resolvedPage}`;
		if (lastCorrection.current !== correction) {
			lastCorrection.current = correction;
			setResolvedPage(resolvedPage);
		}
	}, [page, uncontrolledPage, resolvedPage, loading, setResolvedPage]);
	const paged =
		!manualPagination && pageSize && pageSize > 0
			? sortedRows.slice((resolvedPage - 1) * pageSize, resolvedPage * pageSize)
			: sortedRows;
	const colCount = columns.length + (selectable ? 1 : 0) + (rowNumbers ? 1 : 0);
	const toggleSelected = (id: string) => {
		if (multiple) {
			setSelectedIds(
				selectedSet.has(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
			);
			return;
		}
		setSelectedIds(selectedSet.has(id) ? [] : [id]);
	};

	return (
		<div className="flex min-w-0 flex-col gap-basalt-space-lg">
			<div
				className={cn(
					"basalt-focus-frame relative isolate min-w-0",
					edge === "attached" ? "rounded-none" : "rounded-basalt-md",
				)}
			>
				<div
					role="region"
					aria-label={`${ariaLabel} scroll area`}
					// biome-ignore lint/a11y/noNoninteractiveTabindex: Named overflow regions need keyboard scrolling.
					tabIndex={0}
					className="basalt-focus basalt-focus-inset relative isolate min-w-0 overflow-auto overscroll-x-contain rounded-basalt-inherit"
					style={{ maxHeight }}
				>
					<Table
						className={cn("w-full", className)}
						density={density}
						aria-label={ariaLabel}
						aria-describedby={ariaDescribedBy}
						aria-busy={loading || undefined}
						data-basalt-data-table=""
					>
						<TableHeader>
							<TableRow>
								{rowNumbers && (
									<TableHead
										scope="col"
										textAlign="end"
										className={cn(
											"sticky top-0 z-10 w-basalt-10 min-w-basalt-10 bg-basalt-control",
											attachedEdge(edge, 0, colCount),
										)}
									>
										<span aria-hidden="true">#</span>
										<span className="sr-only">Row number</span>
									</TableHead>
								)}
								{selectable ? (
									<TableHead
										scope="col"
										className={cn(
											"sticky top-0 z-10 w-basalt-10 min-w-basalt-10 bg-basalt-control text-center",
											attachedEdge(edge, rowNumbers ? 1 : 0, colCount),
										)}
									>
										<span className="sr-only">Select</span>
									</TableHead>
								) : null}
								{columns.map((column, columnIndex) => (
									<TableHead
										key={column.id}
										textAlign={column.textAlign}
										className={cn(
											"sticky top-0 z-10 bg-basalt-control",
											attachedEdge(
												edge,
												(rowNumbers ? 1 : 0) + (selectable ? 1 : 0) + columnIndex,
												colCount,
											),
											column.headerClassName,
										)}
										style={{ width: column.width, minWidth: column.width }}
										scope="col"
										aria-sort={
											column.sortable === false
												? undefined
												: sort?.id === column.id
													? sort.dir === "asc"
														? "ascending"
														: "descending"
													: "none"
										}
									>
										{column.sortable === false ? (
											<span
												className={cn(
													"flex items-center gap-basalt-control-gap",
													column.textAlign === "end" && "w-full justify-end text-end",
												)}
											>
												{column.headerContent ?? column.header}
											</span>
										) : (
											<TableSortableHeader
												textAlign={column.textAlign}
												sorted={sort?.id === column.id ? sort.dir : undefined}
												aria-label={column.header}
												onClick={() =>
													requestSort(
														sort?.id === column.id && sort.dir === "asc"
															? { id: column.id, dir: "desc" }
															: { id: column.id, dir: "asc" },
													)
												}
											>
												{column.headerContent ?? column.header}
											</TableSortableHeader>
										)}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{loading ? (
								<TableRow>
									<TableCell colSpan={colCount} className={cn("p-0", attachedEdge(edge, 0, 1))}>
										<div role="status" className="flex flex-col gap-basalt-space-lg p-basalt-card">
											<span className="sr-only">Loading</span>
											<Skeleton width="84%" />
											<Skeleton width="60%" />
											<Skeleton width="72%" />
										</div>
									</TableCell>
								</TableRow>
							) : error != null && error !== false ? (
								<TableRow>
									<TableCell colSpan={colCount} className={cn("p-0", attachedEdge(edge, 0, 1))}>
										<div
											role="alert"
											className="flex flex-wrap items-center justify-between gap-basalt-space-lg px-basalt-card py-basalt-card-sm"
										>
											<div className="flex min-w-0 items-center gap-basalt-space-lg text-basalt-base text-basalt-foreground">
												<CircleAlert
													aria-hidden="true"
													className="size-basalt-icon-lg shrink-0 text-basalt-danger"
												/>
												<div className="min-w-0">{error}</div>
											</div>
											{onRetry ? (
												<Button variant="outline" size="sm" onClick={onRetry}>
													{retryLabel}
												</Button>
											) : null}
										</div>
									</TableCell>
								</TableRow>
							) : paged.length === 0 ? (
								<TableRow>
									<TableCell colSpan={colCount} className={cn("p-0", attachedEdge(edge, 0, 1))}>
										<div role="status">
											{typeof empty === "string" ? <Empty size="sm" title={empty} /> : empty}
										</div>
									</TableCell>
								</TableRow>
							) : (
								paged.map(({ row, key, selectId }, rowIndex) => {
									const isSelected = selectedSet.has(selectId);
									return (
										<TableRow
											key={key}
											variant={isSelected ? "selected" : "default"}
											data-selected={isSelected ? "true" : undefined}
										>
											{rowNumbers && (
												<TableCell
													data-row-number=""
													textAlign="end"
													className={cn(
														"text-basalt-sm text-basalt-muted-foreground",
														attachedEdge(edge, 0, colCount),
													)}
												>
													{(pageSize && pageSize > 0 ? (resolvedPage - 1) * pageSize : 0) +
														rowIndex +
														1}
												</TableCell>
											)}
											{selectable ? (
												<TableCell
													className={cn(
														"text-center",
														attachedEdge(edge, rowNumbers ? 1 : 0, colCount),
													)}
												>
													<Checkbox
														checked={isSelected}
														aria-label={`Select ${selectId}`}
														onCheckedChange={() => toggleSelected(selectId)}
														className="align-middle"
													/>
												</TableCell>
											) : null}
											{columns.map((column, columnIndex) => {
												const cell = column.accessor(row);
												return (
													<TableCell
														key={column.id}
														textAlign={column.textAlign}
														className={cn(
															column.wrap ? "whitespace-normal break-words" : "whitespace-nowrap",
															attachedEdge(
																edge,
																(rowNumbers ? 1 : 0) + (selectable ? 1 : 0) + columnIndex,
																colCount,
															),
															column.cellClassName,
														)}
														style={{ minWidth: column.width }}
													>
														{typeof cell === "bigint" ? String(cell) : cell}
													</TableCell>
												);
											})}
										</TableRow>
									);
								})
							)}
						</TableBody>
					</Table>
				</div>
			</div>
			{pageSize && pageSize > 0 ? (
				<Pagination
					page={resolvedPage}
					pageCount={pageCount}
					disabled={loading}
					onPageChange={setResolvedPage}
					className={edge === "attached" ? "px-basalt-panel-x pb-basalt-panel-y" : undefined}
				/>
			) : null}
		</div>
	);
}
