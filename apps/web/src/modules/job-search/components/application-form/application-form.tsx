"use client";

import { FormProvider } from "react-hook-form";
import type { Application, Cv } from "@repo/shared/job-search";
import { cn } from "@repo/ui/lib/utils";
import { SOURCE_SUGGESTIONS } from "../../constants";
import { ContactsCard } from "./contacts-card";
import { DetailsCard } from "./details-card";
import { FormFooter } from "./form-footer";
import { TimelineCard } from "./timeline";
import { useApplicationForm, type ApplicationActions } from "./use-application-form";

/** Adds an application (`application` null) or edits one, as a timeline of what happened, with its details and contacts. */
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
  const { form, pending, busy, save, markSent, saveDraft, remove, removed } = useApplicationForm(application, cvs, today, actions);
  const { errors } = form.formState;
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={save} className="flex flex-col gap-stack">
        <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <TimelineCard application={application} cvs={cvs} today={today} />
          <div className={cn("flex min-w-0 flex-col gap-stack", !application && "max-lg:order-first")}>
            <DetailsCard sources={[...new Set([...sources, ...SOURCE_SUGGESTIONS])]} />
            <ContactsCard />
          </div>
        </div>
        <FormFooter
          company={application?.company ?? ""}
          pending={pending}
          busy={busy}
          markSent={markSent}
          saveDraft={saveDraft}
          error={pending ? null : (errors.root?.message ?? errors.events?.root?.message ?? null)}
          remove={remove}
          onRemoved={removed}
        />
      </form>
    </FormProvider>
  );
}
