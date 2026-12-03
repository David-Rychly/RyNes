import Link from "next/link";
import type { Application } from "@repo/shared/job-search";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { formatDate, news } from "../../lib";
import { StatusBadge } from "../status-badge";

/** The newest steps across every application. */
export function NewsCard({ applications, today }: { applications: Application[]; today: string }) {
  const items = news(applications);
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>Latest news</CardTitle>
      </CardHeader>
      {items.length === 0 ? (
        <p className="type-small text-muted-foreground">
          No replies yet. When someone gets in touch, log it on the application.
        </p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {items.map((item, i) => (
            <li key={`${item.appId}-${i}`} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <Link href={`/job-search/applications/${item.appId}`} className="type-body-strong hover:underline">
                  {item.company}
                </Link>
                <span className="type-small type-num shrink-0 text-muted-foreground">
                  {formatDate(item.day, today)}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <StatusBadge status={item.outcome} />
                <span className="type-small text-muted-foreground">{item.description}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
