"use client";

import { useActionState } from "react";
import { CircleCheck, CircleX, RefreshCw } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { cn } from "@repo/ui/lib/utils";
import type { FetchNowState } from "../actions";
import { formatUpdated } from "../lib";

type FetchNowAction = (prev: FetchNowState) => Promise<FetchNowState>;

/** Runs the morning price fetch on demand, for when the scheduled one didn't come in. */
export function FetchNow({ action }: { action: FetchNowAction }) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" });
  return (
    <form action={formAction}>
      <FetchNowView state={state} pending={pending} />
    </form>
  );
}

/** The button and what the last run did. Kept apart so stories can show every state. */
export function FetchNowView({ state, pending }: { state: FetchNowState; pending: boolean }) {
  return (
    <div className="flex flex-col items-end gap-2">
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        <RefreshCw className={cn(pending && "animate-spin")} strokeWidth={1.75} />
        {pending ? "Fetching prices…" : "Fetch prices now"}
      </Button>
      <p aria-live="polite" className="type-small max-w-sm text-right">
        {!pending && state.status === "done" ? (
          <span className="inline-flex items-center gap-1.5 text-success">
            <CircleCheck className="size-4 shrink-0" strokeWidth={1.75} />
            Saved <span className="type-num">{state.saved}</span> prices at{" "}
            <span className="type-num">{formatUpdated(state.at)}</span>
          </span>
        ) : null}
        {!pending && state.status === "failed" ? (
          <span className="inline-flex items-start gap-1.5 text-destructive">
            <CircleX className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <span>Failed: {state.error}</span>
          </span>
        ) : null}
      </p>
    </div>
  );
}
