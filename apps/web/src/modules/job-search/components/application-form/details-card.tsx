import { ExternalLink } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { ErrorLine, Field } from "@/components/form/field";
import type { ApplicationDraft } from "../../lib";

/** Company, source, the day of applying and the link to the posting. The main card of the form. */
export function DetailsCard({
  draft,
  onChange,
  companyError,
  sources,
}: {
  draft: ApplicationDraft;
  onChange: (patch: Partial<ApplicationDraft>) => void;
  companyError: string | null;
  /** Offered as the source. */
  sources: string[];
}) {
  const hasLink = /^https?:\/\/\S+/.test(draft.link);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
      </CardHeader>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="application-company" label="Company">
          <Input
            id="application-company"
            value={draft.company}
            onChange={(e) => onChange({ company: e.target.value })}
            placeholder="e.g. Mews"
            maxLength={120}
            aria-invalid={companyError ? true : undefined}
            aria-describedby={companyError ? "application-company-error" : undefined}
          />
          {companyError ? (
            <ErrorLine id="application-company-error">{companyError}</ErrorLine>
          ) : null}
        </Field>
        <Field id="application-source" label="Source" optional>
          <Input
            id="application-source"
            list="application-source-list"
            value={draft.source}
            onChange={(e) => onChange({ source: e.target.value })}
            placeholder="e.g. jobs.cz"
            maxLength={80}
          />
          <datalist id="application-source-list">
            {sources.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>
        <Field id="application-date" label="Date applied">
          <Input
            id="application-date"
            type="date"
            value={draft.appliedOn}
            onChange={(e) => onChange({ appliedOn: e.target.value })}
          />
        </Field>
        <Field id="application-link" label="Link to the job posting" optional>
          <div className="flex gap-2">
            <Input
              id="application-link"
              type="url"
              value={draft.link}
              onChange={(e) => onChange({ link: e.target.value })}
              placeholder="https://"
            />
            {hasLink ? (
              <Button
                variant="outline"
                size="icon"
                nativeButton={false}
                render={
                  <a
                    href={draft.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open the job posting in a new tab"
                  />
                }
              >
                <ExternalLink strokeWidth={1.75} />
              </Button>
            ) : null}
          </div>
        </Field>
      </div>
    </Card>
  );
}
