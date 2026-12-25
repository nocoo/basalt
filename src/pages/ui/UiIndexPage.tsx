import { Button } from "@nocoo/basalt/components/button";
import { Empty } from "@nocoo/basalt/components/empty";
import { InputGroup } from "@nocoo/basalt/components/input-group";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { SegmentControl } from "@nocoo/basalt/components/segment-control";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@nocoo/basalt/components/select";
import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { ShowcasePage } from "@/components/ShowcasePage";
import { CATALOG_CATEGORIES } from "./catalog-categories";
import {
	type CatalogIndexCategory,
	type CatalogIndexQuery,
	type CatalogIndexRelease,
	DEFAULT_CATALOG_INDEX_QUERY,
	filterCatalogIndexGroups,
	parseCatalogIndexQuery,
	serializeCatalogIndexQuery,
} from "./catalog-index";
import { readCatalogIndex } from "./catalog-index-loader";
import { HomeGrid } from "./HomeGrid";

const RELEASE_OPTIONS: ReadonlyArray<{ value: CatalogIndexRelease; label: string }> = [
	{ value: "stable", label: "Stable" },
	{ value: "catalog", label: "Catalog" },
];

function queryIsDefault(query: CatalogIndexQuery): boolean {
	return query.q === "" && query.category === "all" && query.release === "all";
}

function activeFilterCount(query: CatalogIndexQuery): number {
	return (
		Number(query.q !== "") + Number(query.category !== "all") + Number(query.release !== "all")
	);
}

export default function UiIndexPage() {
	const index = readCatalogIndex();
	const [searchParams, setSearchParams] = useSearchParams();
	const searchInputRef = useRef<HTMLInputElement>(null);
	const query = useMemo(() => parseCatalogIndexQuery(searchParams), [searchParams]);
	const [searchValue, setSearchValue] = useState(query.q);
	const [filtersOpen, setFiltersOpen] = useState(true);
	const canonicalSearchParams = useMemo(
		() => serializeCatalogIndexQuery(query, searchParams),
		[query, searchParams],
	);
	const groups = useMemo(
		() => filterCatalogIndexGroups(index.groups, query),
		[index.groups, query],
	);
	const resultCount = useMemo(
		() => groups.reduce((count, group) => count + group.items.length, 0),
		[groups],
	);
	const hasFilters = !queryIsDefault(query);
	const filterCount = activeFilterCount(query);

	useEffect(() => {
		if (canonicalSearchParams.toString() !== searchParams.toString()) {
			setSearchParams(canonicalSearchParams, { replace: true });
		}
	}, [canonicalSearchParams, searchParams, setSearchParams]);

	useEffect(() => {
		setSearchValue(query.q);
	}, [query.q]);

	function updateQuery(update: Partial<CatalogIndexQuery>) {
		setSearchParams(serializeCatalogIndexQuery({ ...query, ...update }, searchParams), {
			replace: true,
		});
	}

	function resetFilters() {
		setSearchParams(serializeCatalogIndexQuery(DEFAULT_CATALOG_INDEX_QUERY, searchParams), {
			replace: true,
		});
		searchInputRef.current?.focus();
	}

	return (
		<ShowcasePage
			variant="document"
			data-status="index"
			title="Component library"
			description="Explore Basalt components, charts, and reusable blocks."
			actions={
				<Button
					variant={filtersOpen ? "secondary" : "outline"}
					size="sm"
					icon={<SlidersHorizontal aria-hidden="true" />}
					aria-expanded={filtersOpen}
					aria-controls="catalog-filters"
					onClick={() => setFiltersOpen((open) => !open)}
				>
					Filters
					{filterCount > 0 ? (
						<>
							{" "}
							<span
								aria-hidden="true"
								className="flex h-4 min-w-4 items-center justify-center rounded-basalt-full bg-basalt-primary px-basalt-space-sm text-basalt-sm leading-basalt-tight tabular-nums text-basalt-primary-foreground"
							>
								{filterCount}
							</span>
							<span className="sr-only">({filterCount} active)</span>
						</>
					) : null}
				</Button>
			}
		>
			{filtersOpen ? (
				<search aria-label="Filter components">
					<LayerCard id="catalog-filters" className="space-y-basalt-card">
						<div className="flex flex-col gap-basalt-space-lg xl:flex-row xl:flex-wrap xl:items-end">
							<div className="min-w-0 flex-1 space-y-basalt-space-lg xl:max-w-sm">
								<label
									htmlFor="catalog-search"
									className="block text-basalt-sm font-medium text-basalt-muted-foreground"
								>
									Search
								</label>
								<InputGroup>
									<InputGroup.Addon>
										<Search aria-hidden="true" />
									</InputGroup.Addon>
									<InputGroup.Input
										ref={searchInputRef}
										id="catalog-search"
										type="search"
										value={searchValue}
										onChange={(event) => {
											const nextValue = event.currentTarget.value;
											setSearchValue(nextValue);
											updateQuery({ q: nextValue });
										}}
										placeholder="Search components, charts, and blocks"
										autoComplete="off"
									/>
								</InputGroup>
							</div>
							<div className="space-y-basalt-space-lg">
								<label
									htmlFor="catalog-category"
									className="block text-basalt-sm font-medium text-basalt-muted-foreground"
								>
									Category
								</label>
								<Select
									value={query.category}
									onValueChange={(category) =>
										updateQuery({ category: category as CatalogIndexCategory })
									}
								>
									<SelectTrigger id="catalog-category">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All</SelectItem>
										{CATALOG_CATEGORIES.map((category) => (
											<SelectItem key={category.id} value={category.id}>
												{category.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<SegmentControl
								legend="Release"
								value={query.release}
								options={RELEASE_OPTIONS}
								allOption={{ value: "all" }}
								onValueChange={(release) =>
									updateQuery({ release: release as CatalogIndexRelease })
								}
							/>
						</div>
						<div className="flex min-h-8 flex-wrap items-center justify-between gap-basalt-space-lg">
							<p
								role="status"
								aria-live="polite"
								aria-atomic="true"
								data-result-summary
								className="text-basalt-base text-basalt-muted-foreground"
							>
								{resultCount} {resultCount === 1 ? "result" : "results"}
							</p>
							{hasFilters ? (
								<Button variant="ghost" size="sm" onClick={resetFilters}>
									Reset filters
								</Button>
							) : null}
						</div>
					</LayerCard>
				</search>
			) : null}

			{resultCount > 0 ? (
				<HomeGrid groups={groups} />
			) : (
				<LayerCard padding="none" data-empty-status>
					<Empty
						icon={<Search aria-hidden="true" />}
						title="No matching catalog items"
						description="Try a different keyword or clear the active category and release filters."
						action={
							hasFilters ? (
								<Button variant="outline" size="sm" onClick={resetFilters}>
									Reset filters
								</Button>
							) : null
						}
					/>
				</LayerCard>
			)}
		</ShowcasePage>
	);
}
