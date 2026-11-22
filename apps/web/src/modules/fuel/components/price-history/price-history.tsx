"use client";

import { useState } from "react";
import { ChevronDown, History } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import type { PriceHistory as PriceHistoryData } from "../../lib";
import { DayRow } from "./day-row";

const TITLE = "Price history";
const FIRST_PAGE = 14;
const PAGE = 30;

/** One row per day, one column per station. The day's cheapest price is in bold. */
export function PriceHistory({ history }: { history: PriceHistoryData }) {
  const [visible, setVisible] = useState(FIRST_PAGE);
  const { stations, days } = history;

  if (days.length === 0) {
    return (
      <Card variant="side">
        <CardHeader>
          <CardTitle>{TITLE}</CardTitle>
        </CardHeader>
        <EmptyState
          icon={<History />}
          title="No history yet"
          description="Each morning's prices are kept here, day by day."
        />
      </Card>
    );
  }

  const shown = days.slice(0, visible);
  const older = days.length - shown.length;

  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>{TITLE}</CardTitle>
        <CardDescription>
          {days.length === 1 ? "1 day" : `${days.length} days`} of prices, newest first.
        </CardDescription>
      </CardHeader>
      <div className="-mx-card overflow-x-auto px-card">
        <table className="w-full text-left">
          <thead className="type-label text-muted-foreground">
            <tr>
              <th scope="col" className="pr-4 pb-2 font-medium">
                Day
              </th>
              {stations.map((s) => (
                <th key={s.id} scope="col" className="pb-2 pl-4 text-right font-medium whitespace-nowrap">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((day) => (
              <DayRow key={day.key} day={day} stations={stations} />
            ))}
          </tbody>
        </table>
      </div>
      {older > 0 ? (
        <Button variant="outline" size="sm" className="self-start" onClick={() => setVisible((v) => v + PAGE)}>
          <ChevronDown />
          Show older days
        </Button>
      ) : null}
    </Card>
  );
}
