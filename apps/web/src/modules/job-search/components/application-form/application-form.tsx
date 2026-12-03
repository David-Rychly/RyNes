"use client";

import type { Application, Cv } from "@repo/shared/job-search";
import { SOURCE_SUGGESTIONS } from "../../constants";
import { CvChoiceCard } from "./cv-choice-card";
import { DetailsCard } from "./details-card";
import { FormFooter } from "./form-footer";
import { RichTextCard } from "./rich-text-card";
import { StepsCard } from "./steps-card";
import { useApplicationForm, type ApplicationActions } from "./use-application-form";

/** Adds an application (`application` null) or edits one, with its posting, letter, steps and CV version. */
export function ApplicationForm({
  application,
  cvs,
  sources = [],
  today,
  actions,
}: {
  application: Application | null;
  cvs: Cv[];
  /** Sources already used, offered first. */
  sources?: string[];
  today: string;
  actions: ApplicationActions;
}) {
  const form = useApplicationForm(application, cvs, today, actions);
  const { draft, change } = form;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        form.save();
      }}
      className="flex flex-col gap-stack"
    >
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          <DetailsCard
            draft={draft}
            onChange={change}
            companyError={form.companyError}
            sources={[...new Set([...sources, ...SOURCE_SUGGESTIONS])]}
          />
          <RichTextCard
            title="Job posting"
            description="Paste it straight from the job board, the formatting comes with it. Handy when the ad disappears."
            initialHtml={application?.posting ?? ""}
            onChange={(posting) => change({ posting })}
          />
          <RichTextCard
            title="Cover letter"
            description="The letter you sent with this application, so you know what you promised when they call."
            initialHtml={application?.coverLetter ?? ""}
            onChange={(coverLetter) => change({ coverLetter })}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-stack">
          <StepsCard draft={draft} today={today} onChange={(events) => change({ events })} />
          <CvChoiceCard cvs={cvs} value={draft.cvId} today={today} onChange={(cvId) => change({ cvId })} />
        </div>
      </div>
      <FormFooter
        isEditing={application !== null}
        pending={form.pending}
        error={form.error}
        confirmRemove={form.confirmRemove}
        onRemove={form.remove}
      />
    </form>
  );
}
