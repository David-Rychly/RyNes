import Link from "next/link";
import type { Application } from "@repo/shared/job-search";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { nudges } from "../../lib";

/** The main card: applications still in play that have been quiet for two weeks or more. */
export function NudgesCard({
  applications,
  today,
}: {
  applications: Application[];
  today: string;
}) {
  const list = nudges(applications, today);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Needs a nudge</CardTitle>
        <CardDescription>
          Quiet for two weeks or more. A short follow-up email often gets things moving.
        </CardDescription>
      </CardHeader>
      {list.length === 0 ? (
        <EmptyState
          tone="done"
          title="All caught up"
          description="Nothing has been quiet for two weeks."
        />
      ) : (
        <ul>
          {list.map(({ app, line, quietDays, ghosted }) => (
            <li key={app.id} className="flex flex-wrap items-center gap-3 border-t py-row">
              <div className="flex min-w-60 flex-1 flex-col gap-0.5">
                <span className="type-body-strong">{app.company}</span>
                <span className="type-small text-muted-foreground">{line}</span>
              </div>
              {ghosted ? <Badge variant="warning">Ghosted</Badge> : null}
              <span className="type-small type-num text-muted-foreground">
                {quietDays} days quiet
              </span>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={`/job-search/applications/${app.id}`}
                    aria-label={`Log what happened with ${app.company}`}
                  />
                }
              >
                Log what happened
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
