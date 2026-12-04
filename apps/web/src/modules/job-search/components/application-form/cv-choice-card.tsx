import Link from "next/link";
import { useController } from "react-hook-form";
import type { Cv } from "@repo/shared/job-search";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { cn } from "@repo/ui/lib/utils";
import { formatDate, type ApplicationDraft } from "../../lib";

const NONE = { id: "", description: "No CV", meta: "Nothing was attached, or you don't remember." };

/** Which CV version went with the application. */
export function CvChoiceCard({ cvs, today }: { cvs: Cv[]; today: string }) {
  const { field } = useController<ApplicationDraft, "cvId">({ name: "cvId" });
  const options = [
    ...cvs.map((c) => ({ id: c.id, description: c.description, meta: `${c.fileName}, ${formatDate(c.addedOn, today)}` })),
    NONE,
  ];
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle id="cv-choice-label">CV version sent</CardTitle>
      </CardHeader>
      <div role="radiogroup" aria-labelledby="cv-choice-label" className="flex flex-col gap-2">
        {options.map((o) => {
          const checked = (field.value ?? "") === o.id;
          return (
            <label
              key={o.id || "none"}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                checked ? "border-primary-strong bg-primary-soft" : "border-transparent bg-card hover:bg-secondary",
              )}
            >
              <input
                type="radio"
                name="cv-version"
                value={o.id}
                checked={checked}
                onChange={() => field.onChange(o.id || null)}
                className="mt-0.5 size-4.5 shrink-0 accent-primary"
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="type-body-strong">{o.description}</span>
                <span className="type-small break-words text-muted-foreground">{o.meta}</span>
              </span>
            </label>
          );
        })}
      </div>
      <Link href="/job-search/cvs" className="w-fit font-semibold text-primary-strong hover:underline">
        Upload a new version
      </Link>
    </Card>
  );
}
