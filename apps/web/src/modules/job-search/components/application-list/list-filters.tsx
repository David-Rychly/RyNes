import type { ReactNode } from "react";
import { Search } from "lucide-react";
import type { Application, Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Field } from "@/components/form/field";
import { MultiSelect } from "@/components/form/multi-select";
import { STATUS_FILTERS } from "../../constants";
import { isFiltered, matchesStatus, type ListFilters } from "../../lib";

/** Search and the status, source and CV version multi-selects, with "Clear filters" at the end of the line. */
export function ListFiltersCard({
  applications,
  cvs,
  today,
  filters,
  onChange,
  onClear,
}: {
  applications: Application[];
  cvs: Cv[];
  today: string;
  filters: ListFilters;
  onChange: (patch: Partial<ListFilters>) => void;
  onClear: () => void;
}) {
  const sources = [...new Set(applications.map((a) => a.source || "Unknown"))].sort();
  const statusOptions = STATUS_FILTERS.map((s) => ({
    value: s.value,
    label: s.label,
    count: applications.filter((a) => matchesStatus(a, s.value, today)).length,
  }));

  const field = (id: string, label: string, control: ReactNode) => (
    <Field id={`job-search-${id}`} label={label}>
      {control}
    </Field>
  );

  return (
    <Card variant="side" aria-label="Search and filter">
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]">
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-3 lg:col-span-1">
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
        {field(
          "status",
          "Status",
          <MultiSelect
            id="job-search-status"
            placeholder="All"
            value={filters.status}
            options={statusOptions}
            onValueChange={(status) => onChange({ status })}
          />,
        )}
        {field(
          "source",
          "Source",
          <MultiSelect
            id="job-search-source"
            placeholder="Any"
            value={filters.source}
            options={sources.map((s) => ({ value: s, label: s }))}
            onValueChange={(source) => onChange({ source })}
          />,
        )}
        {field(
          "cv",
          "CV version",
          <MultiSelect
            id="job-search-cv"
            placeholder="Any"
            value={filters.cv}
            options={cvs.map((c) => ({ value: c.id, label: c.description }))}
            onValueChange={(cv) => onChange({ cv })}
          />,
        )}
        {isFiltered(filters) ? (
          <Button variant="link" size="sm" onClick={onClear} className="h-8 justify-self-start px-0">
            Clear filters
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
