import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Application, ApplicationInput, Cv } from "@repo/shared/job-search";
import { parseDraft, toDraft, type ActionResult, type ApplicationDraft, type SaveResult } from "../../lib";

export type ApplicationActions = {
  save: (id: string | null, input: ApplicationInput) => Promise<SaveResult>;
  remove: (id: string) => Promise<ActionResult>;
};

const LIST = "/job-search/applications";

/** The form's state: the draft, saving, removing with a confirm step, and the errors to show. */
export function useApplicationForm(
  application: Application | null,
  cvs: Cv[],
  today: string,
  actions: ApplicationActions,
) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => toDraft(application, cvs, today));
  const [error, setError] = useState<string | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult | SaveResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.status === "failed") setError(result.error);
      else router.push(LIST);
    });

  return {
    draft,
    error,
    companyError,
    confirmRemove,
    pending,
    change(patch: Partial<ApplicationDraft>) {
      setDraft((d) => ({ ...d, ...patch }));
      setError(null);
      if ("company" in patch) setCompanyError(null);
    },
    save() {
      const parsed = parseDraft(draft);
      if (parsed.success) return run(() => actions.save(application?.id ?? null, parsed.data));
      const issue = parsed.error.issues[0];
      if (issue?.path[0] === "company") {
        setCompanyError(issue.message);
        document.getElementById("application-company")?.focus();
      } else setError(issue?.message ?? "Check the details.");
    },
    remove() {
      if (!application) return;
      if (confirmRemove) run(() => actions.remove(application.id));
      else setConfirmRemove(true);
    },
  };
}
