import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Application } from "@repo/shared/job-search";
import { daysSince, formatDate, lastEvent, plural, silenceOf, statusOf } from "../../lib";
import { SilenceBadge, StatusBadge } from "../status-badge";

/** One application. The company opens it; the arrow opens the job posting. */
export function ApplicationRow({ app, cvName, today }: { app: Application; cvName?: string; today: string }) {
  const last = lastEvent(app);
  const lastDay = last?.day ?? app.appliedOn;
  const silence = silenceOf(app, today);

  return (
    <tr className="border-t align-top">
      <td className="py-3 pr-4 pl-card">
        <div className="flex items-center gap-1.5">
          <Link href={`/job-search/applications/${app.id}`} className="type-body-strong hover:underline">
            {app.company}
          </Link>
          {app.link ? (
            <a
              href={app.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open the job posting for ${app.company}`}
              className="inline-flex rounded-sm p-1 text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden />
            </a>
          ) : null}
        </div>
      </td>
      <td className="type-num px-4 py-3 whitespace-nowrap">{formatDate(app.appliedOn, today)}</td>
      <td className="px-4 py-3 text-muted-foreground">{app.source || "–"}</td>
      <td className="max-w-50 px-4 py-3 text-muted-foreground">{cvName ?? "–"}</td>
      <td className="max-w-70 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <span>{last?.description ?? "Application sent"}</span>
          <span className="type-small type-num text-muted-foreground">
            {formatDate(lastDay, today)}, {plural(daysSince(lastDay, today), "day")} ago
          </span>
        </div>
      </td>
      <td className="py-3 pr-card pl-4">
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={statusOf(app)} />
          {silence ? <SilenceBadge silence={silence} /> : null}
        </div>
      </td>
    </tr>
  );
}
