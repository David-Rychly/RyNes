import Link from "next/link";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";

/** Save, cancel and, for a saved application, delete with a confirm step. */
export function FormFooter({
  isEditing,
  pending,
  error,
  confirmRemove,
  onRemove,
}: {
  isEditing: boolean;
  pending: boolean;
  error: string | null;
  confirmRemove: boolean;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t pt-6">
      {error ? <ErrorLine>{error}</ErrorLine> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          <Check strokeWidth={1.75} />
          {pending ? "Saving…" : "Save application"}
        </Button>
        <Button asChild variant="outline">
          <Link href="/job-search/applications" aria-disabled={pending}>
            Cancel
          </Link>
        </Button>
        {isEditing ? (
          <Button type="button" variant="destructive" onClick={onRemove} disabled={pending} className="ml-auto">
            <Trash2 strokeWidth={1.75} />
            {confirmRemove ? "Yes, delete it" : "Delete application"}
          </Button>
        ) : null}
      </div>
      {confirmRemove ? (
        <p className="type-small text-muted-foreground">
          The application and its steps are gone for good. The CV version stays.
        </p>
      ) : null}
    </div>
  );
}
