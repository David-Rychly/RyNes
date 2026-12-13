import { useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { CircleAlert } from "lucide-react";
import type { Application, Cv, JobEvent } from "@repo/shared/job-search";
import { Card, CardAction, CardHeader, CardTitle } from "@repo/ui/components/card";
import { draftAsApplication, newestFirst, silenceOf, statusOf, type ApplicationDraft } from "../../../lib";
import { SilenceBadge, StatusBadge } from "../../status-badge";
import { AddEventMenu } from "./add-event-menu";
import { AppliedEntry } from "./applied-entry";
import { EventEntry } from "./event-entry";
import { TimelineItem } from "./timeline-item";

/** What happened, newest on top: where things stand now, every event, and the day of applying at the bottom. */
export function TimelineCard({ application, cvs, today }: { application: Application | null; cvs: Cv[]; today: string }) {
  const { control } = useFormContext<ApplicationDraft>();
  const events = useFieldArray({ control, name: "events" });
  const draft = useWatch({ control }) as ApplicationDraft;
  const app = draftAsApplication(draft);
  const silence = silenceOf(app, today);
  // A draft has no steps yet (the API refuses them): it gets them once it's marked as sent.
  const isDraft = app.isDraft;
  // The fields hold a new event before the watched values do, and the watched values hold later edits.
  const order = newestFirst(events.fields.map((f, i) => draft.events?.[i]?.day ?? f.day));
  const [fresh, setFresh] = useState<number | null>(null);
  const add = (event: JobEvent) => {
    setFresh(events.fields.length);
    events.append(event);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>What happened next</CardTitle>
        {isDraft ? null : (
          <CardAction>
            <AddEventMenu today={today} onAdd={add} />
          </CardAction>
        )}
      </CardHeader>
      <ol className="flex flex-col">
        <TimelineItem dot="today">
          <div className="flex flex-wrap items-center gap-2 py-0.5">
            <StatusBadge status={statusOf(app)} />
            {silence ? <SilenceBadge silence={silence} /> : null}
          </div>
          {silence ? (
            <p className="type-small mt-1 inline-flex items-start gap-1.5 text-warning">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
              {silence.hint}
            </p>
          ) : null}
          {isDraft ? (
            <p className="type-small mt-1 text-muted-foreground">
              Not sent yet. Mark it as sent when you apply, then add what happens next here.
            </p>
          ) : order.length === 0 ? (
            <p className="type-small mt-1 text-muted-foreground">
              Nothing yet. When a recruiter gets in touch or you hear back, add it here and the status follows the
              newest event.
            </p>
          ) : null}
        </TimelineItem>
        {order.map((i) => (
          <EventEntry
            key={events.fields[i]!.id}
            index={i}
            id={events.fields[i]!.id}
            today={today}
            startOpen={i === fresh}
            onRemove={() => events.remove(i)}
          />
        ))}
        <AppliedEntry application={application} cvs={cvs} today={today} />
      </ol>
    </Card>
  );
}
