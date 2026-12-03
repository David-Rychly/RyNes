import { Search } from "lucide-react";
import type { Application, Cv } from "@repo/shared/job-search";
import { Card } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { SelectField } from "@/components/form/select-field";
import { SORT_OPTIONS, STATUS_FILTERS } from "../../constants";
import { matchesStatus, type ListFilters, type SortKey } from "../../lib";
import { ChipGroup } from "./chip-group";

/** Search, sort and the status, source and CV version chips. */
export function ListFiltersCard({
  applications,
  cvs,
  today,
  filters,
  onChange,
}: {
  applications: Application[];
  cvs: Cv[];
  today: string;
  filters: ListFilters;
  onChange: (patch: Partial<ListFilters>) => void;
}) {
  const sources = [...new Set(applications.map((a) => a.source || "Unknown"))].sort();
  const statusOptions = STATUS_FILTERS.map((s) => ({
    value: s.value,
    label: `${s.label} ${applications.filter((a) => matchesStatus(a, s.value, today)).length}`,
  }));

  return (
    <Card variant="side" aria-label="Search and filter">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2">
          <Label htmlFor="job-search-query">Search</Label>
          <div className="relative">
            <Search
              aria-hidden
              strokeWidth={1.75}
              className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="job-search-query"
              type="search"
              value={filters.query}
              onChange={(e) => onChange({ query: e.target.value })}
              placeholder="Company, source, words in the posting or notes"
              className="pl-7"
            />
          </div>
        </div>
        <div className="flex-[0_1_220px]">
          <SelectField
            id="job-search-sort"
            label="Sort by"
            value={filters.sort}
            options={SORT_OPTIONS}
            onChange={(sort) => onChange({ sort: sort as SortKey })}
          />
        </div>
      </div>
      <ChipGroup
        label="Status"
        value={filters.status}
        options={statusOptions}
        onChange={(status) => onChange({ status })}
      />
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <ChipGroup
          label="Source"
          value={filters.source}
          options={[{ value: "all", label: "Any" }, ...sources.map((s) => ({ value: s, label: s }))]}
          onChange={(source) => onChange({ source })}
        />
        <ChipGroup
          label="CV version"
          value={filters.cv}
          options={[{ value: "all", label: "Any" }, ...cvs.map((c) => ({ value: c.id, label: c.description }))]}
          onChange={(cv) => onChange({ cv })}
        />
      </div>
    </Card>
  );
}
