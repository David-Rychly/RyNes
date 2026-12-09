import type { Application } from "@repo/shared/job-search";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@repo/ui/components/hover-card";

/** The line on what the job is; hovering it shows the note, when there is one. */
export function DescriptionCell({ app }: { app: Application }) {
  if (!app.note) return <span className="text-muted-foreground">{app.description || "–"}</span>;
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={300}
        render={<span tabIndex={0} />}
        className="rounded-sm text-muted-foreground underline decoration-dotted underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-ring"
      >
        {app.description || "Note"}
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="start" className="max-h-96 w-80 overflow-y-auto p-4">
        <p className="type-body-strong mb-1">Note</p>
        <p className="type-small whitespace-pre-line">{app.note}</p>
      </HoverCardContent>
    </HoverCard>
  );
}
