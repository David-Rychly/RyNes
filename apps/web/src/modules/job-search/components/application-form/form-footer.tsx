import Link from "next/link";
import { Check } from "lucide-react";
import { Button, buttonVariants } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";
import type { ActionResult } from "../../lib";
import { DeleteDialog } from "../delete-dialog";

/** Save, cancel and, for a saved application, delete after a dialog asks first. */
export function FormFooter({
  company,
  pending,
  error,
  remove,
  onRemoved,
}: {
  /** The saved company name, for the dialog. */
  company: string;
  pending: boolean;
  error: string | null;
  /** Null for a new application. */
  remove: (() => Promise<ActionResult>) | null;
  onRemoved: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t pt-6">
      {error ? <ErrorLine>{error}</ErrorLine> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          <Check strokeWidth={1.75} />
          {pending ? "Saving…" : "Save application"}
        </Button>
        <Link
          href="/job-search/applications"
          aria-disabled={pending}
          className={buttonVariants({ variant: "outline" })}
        >
          Cancel
        </Link>
        {remove ? (
          <DeleteDialog
            title={`Delete the application to ${company}?`}
            description="The application and everything that happened are gone for good. The CV version stays."
            remove={remove}
            onDone={onRemoved}
            trigger={{
              label: "Delete application",
              size: "default",
              disabled: pending,
              className: "ml-auto",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
