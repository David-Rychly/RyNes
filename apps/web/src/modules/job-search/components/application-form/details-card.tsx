import { useFormContext, useWatch } from "react-hook-form";
import { ExternalLink } from "lucide-react";
import { buttonVariants } from "@repo/ui/components/button";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { ApplicationDraft } from "../../lib";

const invalid = (id: string, error?: { message?: string }) => ({
  "aria-invalid": !!error || undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

/** Company, source, the day of applying and the link to the posting. The main card of the form. */
export function DetailsCard({ sources }: { /** Offered as the source. */ sources: string[] }) {
  const { register, control, formState } = useFormContext<ApplicationDraft>();
  const { errors } = formState;
  const link = useWatch({ control, name: "link" });
  const hasLink = /^https?:\/\/\S+/.test(link);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
      </CardHeader>
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <Field id="application-company" label="Company" error={errors.company?.message}>
          <Input
            id="application-company"
            placeholder="e.g. Mews"
            {...invalid("application-company", errors.company)}
            {...register("company")}
          />
        </Field>
        <Field id="application-source" label="Source" optional error={errors.source?.message}>
          <Input
            id="application-source"
            list="application-source-list"
            placeholder="e.g. jobs.cz"
            {...invalid("application-source", errors.source)}
            {...register("source")}
          />
          <datalist id="application-source-list">
            {sources.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>
        <Field id="application-date" label="Date applied" error={errors.appliedOn?.message}>
          <Input
            id="application-date"
            type="date"
            {...invalid("application-date", errors.appliedOn)}
            {...register("appliedOn")}
          />
        </Field>
        <Field id="application-link" label="Link to the job posting" optional error={errors.link?.message}>
          <div className="flex gap-2">
            <Input
              id="application-link"
              type="url"
              placeholder="https://"
              {...invalid("application-link", errors.link)}
              {...register("link")}
            />
            {hasLink ? (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open the job posting in a new tab"
                className={buttonVariants({ variant: "outline", size: "icon" })}
              >
                <ExternalLink strokeWidth={1.75} />
              </a>
            ) : null}
          </div>
        </Field>
      </div>
    </Card>
  );
}
