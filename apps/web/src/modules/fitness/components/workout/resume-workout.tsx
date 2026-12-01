"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card, CardTitle } from "@repo/ui/components/card";
import { loadWorkout, workoutKey } from "../../lib";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("cs-CZ", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Europe/Prague",
  });

/** The workout running on this phone, if any, with a way back into it. Nothing on the server or without one. */
export function ResumeWorkout({ userId }: { userId: string }) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(workoutKey(userId));
      } catch {
        return null;
      }
    },
    () => null,
  );
  const draft = raw ? loadWorkout(userId) : null;
  if (!draft) return null;
  const done = draft.exercises.flatMap((e) => e.sets).filter((s) => s.done).length;

  return (
    <Card variant="side" className="max-w-2xl flex-row items-center gap-3 p-card">
      <div className="min-w-0 flex-1">
        <CardTitle>{draft.name} is going</CardTitle>
        <p className="type-small text-muted-foreground">
          Started {time(draft.startedAt)}, {done} {done === 1 ? "set" : "sets"} done
        </p>
      </div>
      <Button asChild>
        <Link href="/fitness/workout">
          <Play strokeWidth={1.75} />
          Resume
        </Link>
      </Button>
    </Card>
  );
}
