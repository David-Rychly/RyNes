"use client";

import { FormProvider } from "react-hook-form";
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
  const { form, pending, save, remove, removed } = useApplicationForm(application, cvs, today, actions);
  const { errors } = form.formState;
  const setText = (name: "posting" | "coverLetter") => (html: string) =>
    form.setValue(name, html, { shouldDirty: true });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={save} className="flex flex-col gap-stack">
        <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-stack">
            <DetailsCard sources={[...new Set([...sources, ...SOURCE_SUGGESTIONS])]} />
            <RichTextCard
              title="Job posting"
              description="Paste it straight from the job board, the formatting comes with it. Handy when the ad disappears."
              initialHtml={application?.posting ?? ""}
              error={errors.posting?.message}
              onChange={setText("posting")}
            />
            <RichTextCard
              title="Cover letter"
              description="The letter you sent with this application, so you know what you promised when they call."
              initialHtml={application?.coverLetter ?? ""}
              error={errors.coverLetter?.message}
              onChange={setText("coverLetter")}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-stack">
            <StepsCard today={today} />
            <CvChoiceCard cvs={cvs} today={today} />
          </div>
        </div>
        <FormFooter
          company={application?.company ?? ""}
          pending={pending}
          error={pending ? null : (errors.root?.message ?? errors.events?.root?.message ?? null)}
          remove={remove}
          onRemoved={removed}
        />
      </form>
    </FormProvider>
  );
}
