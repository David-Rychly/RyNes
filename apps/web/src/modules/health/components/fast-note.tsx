import type { ReactNode } from "react";
import { GlassWater } from "lucide-react";

/** What a fast day says instead of meals. */
export function FastNote({ action }: { action?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-md bg-secondary p-3">
      <GlassWater
        aria-hidden
        className="mt-0.5 size-5 shrink-0 text-muted-foreground"
        strokeWidth={1.75}
      />
      <div className="flex min-w-0 flex-col items-start gap-1">
        <p className="type-body-strong">Fast day</p>
        <p className="type-small text-muted-foreground">
          Water, plain tea and black coffee. Eat if you feel faint or unwell.
        </p>
        {action}
      </div>
    </div>
  );
}
