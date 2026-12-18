import type { Application } from "@repo/shared/job-search";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@repo/ui/components/hover-card";
import { STATUS_LABEL } from "../../constants";
import { daysSince, formatDate, lastEvent, newestFirst, plural } from "../../lib";

/** The latest step and how long ago it was; hovering it shows every step. */
export function LatestCell({ app, today }: { app: Application; today: string }) {
  const last = lastEvent(app);
  const lastDay = last?.day ?? app.appliedOn;
  const summary = (
    <>
      <span>{last?.description ?? (app.isDraft ? "Not sent yet" : "Application sent")}</span>
      <span className="type-small type-num text-muted-foreground">
        {formatDate(lastDay, today)}, {plural(daysSince(lastDay, today), "day")} ago
      </span>
    </>
  );
  if (!last) return <div className="flex flex-col gap-0.5">{summary}</div>;

  const steps = [
    ...newestFirst(app.events.map((e) => e.day)).map((i) => {
      const e = app.events[i]!;
      return { day: e.day, description: e.description, outcome: STATUS_LABEL[e.outcome] };
    }),
    { day: app.appliedOn, description: "Applied", outcome: "" },
  ];

  return (
    <HoverCard>
      <HoverCardTrigger
        delay={300}
        render={<span tabIndex={0} />}
        className="flex flex-col gap-0.5 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-ring"
      >
        {summary}
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="start" className="w-80 p-4">
        <p className="type-body-strong mb-2">Timeline</p>
        <ol className="flex flex-col gap-2 border-l pl-3">
          {steps.map((s, i) => (
            <li key={i} className="flex flex-col gap-0.5">
              <span className="type-small type-num text-muted-foreground">
                {formatDate(s.day, today)}
                {s.outcome ? ` · ${s.outcome}` : ""}
              </span>
              <span className="type-small">{s.description}</span>
            </li>
          ))}
        </ol>
      </HoverCardContent>
    </HoverCard>
  );
}
