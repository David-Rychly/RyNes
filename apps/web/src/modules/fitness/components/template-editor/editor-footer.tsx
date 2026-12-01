import { Button } from "@repo/ui/components/button";

/** Delete (asking once more) and save, with what deleting does once it's asked. */
export function EditorFooter({
  isNew,
  dirty,
  pending,
  confirmRemove,
  onRemove,
}: {
  isNew: boolean;
  dirty: boolean;
  pending: boolean;
  confirmRemove: boolean;
  onRemove: () => void;
}) {
  return (
    <>
      {confirmRemove ? (
        <p className="type-small text-muted-foreground">
          The template goes for good. Workouts you did with it stay.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {isNew ? null : (
          <Button
            type="button"
            variant="destructive"
            className="mr-auto"
            disabled={pending}
            onClick={onRemove}
          >
            {confirmRemove ? "Yes, delete it" : "Delete template"}
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : dirty || isNew ? "Save template" : "Saved"}
        </Button>
      </div>
    </>
  );
}
