"use client";

import { useState } from "react";
import { Button } from "@repo/ui/components/button";

/** Throws the workout away, after asking once more. */
export function CancelWorkout({ onCancel }: { onCancel: () => void }) {
  const [asking, setAsking] = useState(false);
  return asking ? (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="type-small text-muted-foreground">Nothing from this workout is kept.</p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => setAsking(false)}>
          Keep going
        </Button>
        <Button type="button" variant="destructive" onClick={onCancel}>
          Yes, cancel it
        </Button>
      </div>
    </div>
  ) : (
    <Button
      type="button"
      variant="ghost"
      className="text-destructive"
      onClick={() => setAsking(true)}
    >
      Cancel workout
    </Button>
  );
}
