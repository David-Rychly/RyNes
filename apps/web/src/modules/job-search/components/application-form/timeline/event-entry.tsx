import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { formatDate, type ApplicationDraft } from "../../../lib";
import { StatusBadge } from "../../status-badge";
import { EntryToggle } from "./entry-toggle";
import { EventFields } from "./event-fields";
import { TimelineItem } from "./timeline-item";

/** One thing that happened: the day, the outcome and what was said, opening into the fields to change them. */
export function EventEntry({
  index,
  id,
  today,
  startOpen,
  onRemove,
}: {
  index: number;
  /** The field array's id for the event. */
  id: string;
  today: string;
  /** A new event opens at once, to be filled in. */
  startOpen: boolean;
  onRemove: () => void;
}) {
  const { control, formState } = useFormContext<ApplicationDraft>();
  const step = useWatch({ control, name: `events.${index}` });
  const [picked, setPicked] = useState(startOpen);
  const open = picked || !!formState.errors.events?.[index];
  const panel = `event-${id}`;
  if (!step) return null;
  return (
    <TimelineItem dot={step.outcome}>
      <EntryToggle
        open={open}
        panel={panel}
        onToggle={() => setPicked(!picked)}
        className="-mx-2 -my-1 w-[calc(100%+1rem)] px-2 py-1 transition-colors hover:bg-secondary"
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="type-num">{step.day ? formatDate(step.day, today) : "No date"}</span>
          <StatusBadge status={step.outcome} />
        </span>
        <span className="type-body-strong">{step.description || "Nothing said yet"}</span>
        {!open && step.detail ? (
          <span className="type-small line-clamp-2 text-muted-foreground">{step.detail}</span>
        ) : null}
      </EntryToggle>
      <div id={panel} hidden={!open} className="mt-3">
        <EventFields index={index} field={panel} autoFocus={startOpen} onRemove={onRemove} />
      </div>
    </TimelineItem>
  );
}
