"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@repo/ui/components/sonner";
import { Button } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";
import type { ActionResult } from "../../lib";

/** Deletes the workout after asking once more, then goes back to the list. */
export function DeleteWorkout({
  id,
  name,
  remove,
}: {
  id: string;
  name: string;
  remove: (id: string) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      const result = await remove(id);
      if (result.status === "failed") return setError(result.error);
      toast.success(`${name} deleted`);
      router.push("/fitness/workouts");
    });

  if (!asking) {
    return (
      <Button
        type="button"
        variant="ghost"
        className="self-start text-destructive"
        onClick={() => setAsking(true)}
      >
        Delete workout
      </Button>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="type-small text-muted-foreground">
        Its sets go too, and next time starts from the workout before.
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => setAsking(false)} disabled={pending}>
          Keep it
        </Button>
        <Button type="button" variant="destructive" onClick={confirm} disabled={pending}>
          {pending ? "Deleting…" : "Yes, delete it"}
        </Button>
      </div>
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </div>
  );
}
