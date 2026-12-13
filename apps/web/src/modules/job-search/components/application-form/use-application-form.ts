import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import type { Application, ApplicationInput, Cv } from "@repo/shared/job-search";
import { ApplicationDraftSchema, toDraft, type ActionResult, type SaveResult } from "../../lib";

export type ApplicationActions = {
  save: (id: string | null, input: ApplicationInput) => Promise<SaveResult>;
  remove: (id: string) => Promise<ActionResult>;
};

const LIST = "/job-search/applications";

/** What a save button does: save as it is, mark a draft as sent, or save a new one as a draft. */
export type SaveKind = "save" | "sent" | "draft";

/** The form, saving (as it is, as sent or as a draft) and removing. Back to the list once any is done. */
export function useApplicationForm(
  application: Application | null,
  cvs: Cv[],
  today: string,
  actions: ApplicationActions,
) {
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(ApplicationDraftSchema),
    defaultValues: toDraft(application, cvs, today),
  });
  const [pending, startTransition] = useTransition();
  // Which button started the save, so only that one says it's working.
  const [started, setStarted] = useState<SaveKind>("save");

  // Set before the transition: a state update inside one only shows once it ends.
  const submit = (kind: SaveKind, input: ApplicationInput) => {
    setStarted(kind);
    startTransition(async () => {
      const result = await actions.save(application?.id ?? null, input);
      if (result.status === "failed") form.setError("root", { message: result.error });
      else router.push(LIST);
    });
  };

  // The extra buttons change fields only in what is sent: if saving fails, the form stays as it was.
  return {
    form,
    pending,
    /** The button whose save is in progress, or null. */
    busy: pending ? started : null,
    save: form.handleSubmit((input) => submit("save", input)),
    /** Null unless it's a saved draft. Saves it as sent today, with any other changes. */
    markSent: application?.isDraft
      ? form.handleSubmit((input) => submit("sent", { ...input, isDraft: false, appliedOn: today }))
      : null,
    /** Null unless it's a new application. Saves it as a job you haven't applied to yet. */
    saveDraft: application
      ? null
      : form.handleSubmit((input) => submit("draft", { ...input, isDraft: true })),
    /** Null for a new application, which has nothing to delete yet. Its dialog asks first. */
    remove: application ? () => actions.remove(application.id) : null,
    /** Back to the list once the application is gone. */
    removed: () => router.push(LIST),
  };
}
