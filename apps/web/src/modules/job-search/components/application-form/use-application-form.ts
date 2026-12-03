import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Application, ApplicationInput, Cv } from "@repo/shared/job-search";
import {
  parseDraft,
  toDraft,
  type ActionResult,
  type ApplicationDraft,
  type SaveResult,
} from "../../lib";

export type ApplicationActions = {
  save: (id: string | null, input: ApplicationInput) => Promise<SaveResult>;
  remove: (id: string) => Promise<ActionResult>;
};

const LIST = "/job-search/applications";

/** The form's state: the draft, saving, removing, and the errors to show. */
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
    /** Null for a new application, which has nothing to delete yet. Its dialog asks first. */
    remove: application ? () => actions.remove(application.id) : null,
    /** Back to the list once the application is gone. */
    removed: () => router.push(LIST),
  };
}
