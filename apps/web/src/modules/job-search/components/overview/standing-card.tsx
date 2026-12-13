import type { Application } from "@repo/shared/job-search";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { cn } from "@repo/ui/lib/utils";
import { STATUS_LABEL } from "../../constants";
import { percent, pipeline, type SentStatus, SILENT_DAYS, silentCounts } from "../../lib";

const BAR: Record<SentStatus, string> = {
  sent: "bg-subtle",
  waiting: "bg-primary",
  offer: "bg-success",
  denied: "bg-destructive",
  withdrawn: "bg-surface-3",
};

/** How many applications are at each status, and how many went silent. */
export function StandingCard({
  applications,
  today,
}: {
  applications: Application[];
  today: string;
}) {
  const { ghosted, ignored } = silentCounts(applications, today);
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>Where things stand</CardTitle>
      </CardHeader>
      <ul className="flex flex-col gap-3.5">
        {pipeline(applications).map(({ status, count }) => (
          <li key={status} className="flex flex-col gap-1.5">
            <div className="flex justify-between gap-2">
              <span>{STATUS_LABEL[status]}</span>
              <span className="type-small type-num text-muted-foreground">{count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary" aria-hidden>
              <div
                className={cn("h-full rounded-full", BAR[status])}
                style={{ width: `${percent(count, applications.length)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="type-small border-t pt-3 text-muted-foreground">
        {ghosted || ignored
          ? `Silent for more than ${SILENT_DAYS} days: ${ghosted} ghosted you after a reply, ${ignored} never answered.`
          : `Nobody has gone silent for more than ${SILENT_DAYS} days.`}
      </p>
    </Card>
  );
}
