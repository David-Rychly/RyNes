import type { ReactNode } from "react";
import { cn } from "@repo/ui/lib/utils";

const DOT = {
  today: "border-2 border-primary-strong bg-primary-soft",
  applied: "border-2 border-muted-foreground bg-card",
  waiting: "bg-primary-strong",
  offer: "bg-success",
  denied: "bg-destructive",
  withdrawn: "bg-muted-foreground",
};

/** One stop on the timeline: a dot on the rail, the line down to the next one, and what happened. */
export function TimelineItem({
  dot,
  last = false,
  children,
}: {
  dot: keyof typeof DOT;
  /** The oldest stop has no line below it. */
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <div aria-hidden className="flex w-3 shrink-0 flex-col items-center pt-2">
        <span className={cn("size-3 shrink-0 rounded-full", DOT[dot])} />
        {last ? null : <span className="mt-1 w-px flex-1 bg-border" />}
      </div>
      <div className={cn("min-w-0 flex-1", !last && "pb-10")}>{children}</div>
    </li>
  );
}
