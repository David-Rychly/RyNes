import { CircleAlert, Plus } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card, CardAction, CardHeader, CardTitle } from "@repo/ui/components/card";
import { STEP_PRESETS } from "../../constants";
import { draftAsApplication, silenceOf, statusOf, type ApplicationDraft, type EventDraft } from "../../lib";
import { SilenceBadge, StatusBadge } from "../status-badge";
import { StepRow } from "./step-row";

/** What happened after applying. The status follows the latest step. */
export function StepsCard({
  draft,
  today,
  onChange,
}: {
  draft: ApplicationDraft;
  today: string;
  onChange: (events: EventDraft[]) => void;
}) {
  const app = draftAsApplication(draft);
  const silence = silenceOf(app, today);
  const update = (key: string, patch: Partial<EventDraft>) =>
    onChange(draft.events.map((e) => (e.key === key ? { ...e, ...patch } : e)));

  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>What happened next</CardTitle>
        <CardAction className="flex flex-wrap gap-1.5">
          <StatusBadge status={statusOf(app)} />
          {silence ? <SilenceBadge silence={silence} /> : null}
        </CardAction>
      </CardHeader>
      {silence ? (
        <p className="type-small inline-flex items-start gap-1.5 text-warning">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          {silence.hint}
        </p>
      ) : null}
      {draft.events.length === 0 ? (
        <p className="type-small text-muted-foreground">
          Nothing yet. When a recruiter gets in touch or you hear back, add it here and the status follows the
          latest step.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {draft.events.map((e) => (
            <StepRow
              key={e.key}
              step={e}
              onChange={(patch) => update(e.key, patch)}
              onRemove={() => onChange(draft.events.filter((x) => x.key !== e.key))}
            />
          ))}
        </ol>
      )}
      <div role="group" aria-labelledby="add-step-label" className="flex flex-col gap-2">
        <span id="add-step-label" className="type-label text-muted-foreground">
          Add a step
        </span>
        <div className="flex flex-wrap gap-2">
          {STEP_PRESETS.map((p) => (
            <Button
              key={p.label}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                onChange([...draft.events, { key: crypto.randomUUID(), day: today, description: p.description, outcome: p.outcome }])
              }
            >
              <Plus strokeWidth={1.75} />
              {p.label}
            </Button>
          ))}
        </div>
      </div>
    </Card>
  );
}
