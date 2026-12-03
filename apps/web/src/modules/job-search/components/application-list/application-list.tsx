"use client";

import { useState } from "react";
import { SearchX } from "lucide-react";
import type { Application, Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { jobSearchModule } from "../../module";
import { filterApplications, isFiltered, NO_FILTERS, type ListFilters } from "../../lib";
import { AddApplicationButton } from "../add-application-button";
import { ApplicationTable } from "./application-table";
import { ListFiltersCard } from "./list-filters";

/** Every application, searchable and filtered by status, source and CV version. */
export function ApplicationList({
  applications,
  cvs,
  today,
  initialFilters = NO_FILTERS,
}: {
  applications: Application[];
  cvs: Cv[];
  today: string;
  initialFilters?: ListFilters;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const shown = filterApplications(applications, filters, today);
  const clear = () => setFilters((f) => ({ ...NO_FILTERS, sort: f.sort }));

  if (applications.length === 0) {
    const Icon = jobSearchModule.icon;
    return (
      <EmptyState
        size="page"
        icon={<Icon />}
        title="No applications yet"
        description="Add the first job you applied for. You can fill in the rest later."
        action={<AddApplicationButton />}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ListFiltersCard
        applications={applications}
        cvs={cvs}
        today={today}
        filters={filters}
        onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="type-small text-muted-foreground" aria-live="polite">
          {shown.length === applications.length
            ? `Showing all ${applications.length} applications`
            : `Showing ${shown.length} of ${applications.length} applications`}
        </span>
        {isFiltered(filters) ? (
          <Button variant="link" size="sm" onClick={clear} className="px-0">
            Clear filters
          </Button>
        ) : null}
      </div>
      {shown.length > 0 ? (
        <ApplicationTable applications={shown} cvs={cvs} today={today} />
      ) : (
        <Card>
          <EmptyState
            icon={<SearchX />}
            title="No applications match"
            description="Try a different search, or clear the filters to see everything."
            action={<Button variant="outline" size="sm" onClick={clear}>Clear filters</Button>}
          />
        </Card>
      )}
    </div>
  );
}
