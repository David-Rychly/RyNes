import { useTransition } from "react";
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

/** The form, saving and removing. Back to the list once either is done. */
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

  return {
    form,
    pending,
    save: form.handleSubmit((input) =>
      startTransition(async () => {
        const result = await actions.save(application?.id ?? null, input);
        if (result.status === "failed") form.setError("root", { message: result.error });
        else router.push(LIST);
      }),
    ),
    /** Null for a new application, which has nothing to delete yet. Its dialog asks first. */
    remove: application ? () => actions.remove(application.id) : null,
    /** Back to the list once the application is gone. */
    removed: () => router.push(LIST),
  };
}
