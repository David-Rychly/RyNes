import type { Template } from "@repo/shared/fitness";
import { Card, CardTitle } from "@repo/ui/components/card";
import { Toaster } from "@repo/ui/components/sonner";
import { EQUIPMENT_LABEL } from "../../constants";
import { formatSeconds, summarizeSets, type CreatedResult } from "../../lib";
import { CopyButton } from "../templates-card";

/** Someone else's template to look at, and copy when the person may. */
export function TemplatePreview({
  template,
  copy,
}: {
  template: Template;
  copy?: (id: string) => Promise<CreatedResult>;
}) {
  return (
    <Card className="max-w-2xl gap-3 p-card">
      <div className="flex items-center justify-between gap-3">
        <CardTitle>{template.ownerName}&apos;s plan</CardTitle>
        {copy ? <CopyButton id={template.id} name={template.name} copy={copy} /> : null}
      </div>
      {template.note ? <p className="text-muted-foreground">{template.note}</p> : null}
      <ol>
        {template.exercises.map((e, i) => (
          <li key={i} className="flex flex-col border-t py-row first:border-t-0">
            <span className="font-semibold">{e.exercise.name}</span>
            {e.supersetWithPrevious ? (
              <span className="type-small font-semibold text-primary-strong">
                Superset with {template.exercises[i - 1]?.exercise.name.toLowerCase()}
              </span>
            ) : null}
            <span className="type-small text-muted-foreground">
              {summarizeSets(e.sets, e.exercise.tracking)},{" "}
              {EQUIPMENT_LABEL[e.exercise.equipment].toLowerCase()}
              {e.restSeconds ? `, rest ${formatSeconds(e.restSeconds)}` : ""}
            </span>
          </li>
        ))}
      </ol>
      {template.exercises.length === 0 ? (
        <p className="text-muted-foreground">No exercises in it yet.</p>
      ) : null}
      <Toaster />
    </Card>
  );
}
