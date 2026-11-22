import { Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { DialogFooter } from "@repo/ui/components/dialog";

/** Delete (with a confirm step) on the left, Cancel and Save on the right. */
export function TaskFormFooter({
  isEditing,
  pending,
  confirmDelete,
  onDelete,
  onCancel,
}: {
  isEditing: boolean;
  pending: boolean;
  confirmDelete: boolean;
  onDelete?: () => void;
  onCancel?: () => void;
}) {
  return (
    <>
      <DialogFooter className="flex-wrap items-center gap-3 sm:justify-between">
        <div>
          {isEditing && onDelete ? (
            <Button type="button" variant="destructive" onClick={onDelete} disabled={pending}>
              <Trash2 strokeWidth={1.75} />
              {confirmDelete ? "Yes, delete it" : "Delete task"}
            </Button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save task"}
          </Button>
        </div>
      </DialogFooter>
      {confirmDelete ? (
        <p role="status" className="type-small text-muted-foreground">
          It goes from the list for good. Anything already ticked off still counts towards the streak.
        </p>
      ) : null}
    </>
  );
}
