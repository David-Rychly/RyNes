import type { Application, Cv } from "@repo/shared/job-search";
import { Card } from "@repo/ui/components/card";
import { ApplicationRow } from "./application-row";

const COLUMNS = ["Company", "Description", "Posting", "CV version", "Applied", "Latest", "Status"];

/** The applications as a table; it scrolls sideways on a phone. */
export function ApplicationTable({
  applications,
  cvs,
  today,
}: {
  applications: Application[];
  cvs: Cv[];
  today: string;
}) {
  const cvName = new Map(cvs.map((c) => [c.id, c.description]));
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-260 border-collapse text-left">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th
                key={c}
                scope="col"
                className="type-label px-4 py-3.5 text-muted-foreground first:pl-card last:pr-card"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <ApplicationRow
              key={app.id}
              app={app}
              cvName={app.cvId ? cvName.get(app.cvId) : undefined}
              today={today}
            />
          ))}
        </tbody>
      </table>
    </Card>
  );
}
