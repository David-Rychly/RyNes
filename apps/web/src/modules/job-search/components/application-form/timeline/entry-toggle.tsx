import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";

/** The row of a timeline entry that opens and closes it. Its content must be inline (spans), it sits in a button. */
export function EntryToggle({
  open,
  panel,
  onToggle,
  children,
}: {
  open: boolean;
  /** The id of the panel it opens. */
  panel: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={panel}
      onClick={onToggle}
      className="flex w-full items-start gap-2 rounded-md py-0.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">{children}</span>
      <ChevronDown
        aria-hidden
        strokeWidth={1.75}
        className={cn("mt-1 size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
      />
    </button>
  );
}
