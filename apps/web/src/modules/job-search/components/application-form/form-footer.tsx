import Link from "next/link";
import { Check, FilePen, Send } from "lucide-react";
import { Button, buttonVariants } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";
import type { ActionResult } from "../../lib";
import { DeleteDialog } from "../delete-dialog";
import type { SaveKind } from "./use-application-form";

/** Save, save as a draft or mark a draft as sent, cancel and, for a saved application, delete after a dialog asks first. */
export function FormFooter({
  company,
  pending,
  busy,
  error,
  markSent,
  saveDraft,
  remove,
  onRemoved,
}: {
  /** The saved company name, for the dialog. */
  company: string;
  pending: boolean;
  /** The button whose save is in progress, or null. */
  busy: SaveKind | null;
  error: string | null;
  /** Null unless it's a saved draft. */
  markSent: (() => void) | null;
  /** Null unless it's a new application. */
  saveDraft: (() => void) | null;
  /** Null for a new application. */
  remove: (() => Promise<ActionResult>) | null;
  onRemoved: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t pt-6">
      {error ? <ErrorLine>{error}</ErrorLine> : null}
      <div className="flex flex-wrap items-center gap-3">
        {markSent ? (
          <Button type="button" disabled={pending} onClick={markSent}>
            <Send strokeWidth={1.75} />
            {busy === "sent" ? "Marking as sent…" : "Mark as sent"}
          </Button>
        ) : null}
        <Button type="submit" variant={markSent ? "outline" : "default"} disabled={pending}>
          <Check strokeWidth={1.75} />
          {busy === "save" ? "Saving…" : markSent ? "Save draft" : "Save application"}
        </Button>
        {saveDraft ? (
          <Button type="button" variant="outline" disabled={pending} onClick={saveDraft}>
            <FilePen strokeWidth={1.75} />
            {busy === "draft" ? "Saving draft…" : "Save as draft"}
          </Button>
        ) : null}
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
