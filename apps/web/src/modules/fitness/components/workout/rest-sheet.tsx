import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { cn } from "@repo/ui/lib/utils";
import { REST_OPTIONS } from "../../constants";
import { formatSeconds } from "../../lib";

/** Picks how long to rest after each set of one exercise, for the rest of this workout. */
export function RestSheet({
  name,
  open,
  value,
  onOpenChange,
  onPick,
}: {
  name: string;
  open: boolean;
  value: number;
  onOpenChange: (open: boolean) => void;
  onPick: (seconds: number) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-4 px-4 pb-6">
        <SheetHeader className="px-0">
          <SheetTitle>Rest after each set</SheetTitle>
          <SheetDescription>For {name.toLowerCase()}, in this workout.</SheetDescription>
        </SheetHeader>
        <div className="grid grid-cols-5 gap-2">
          {REST_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={value === s}
              onClick={() => {
                onPick(s);
                onOpenChange(false);
              }}
              className={cn(
                "type-num h-11 cursor-pointer rounded-md font-semibold outline-none focus-visible:outline-2 focus-visible:outline-ring",
                value === s
                  ? "bg-primary-soft text-primary-strong"
                  : "bg-secondary text-foreground hover:bg-surface-3",
              )}
            >
              {s === 0 ? "Off" : formatSeconds(s)}
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
