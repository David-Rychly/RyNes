import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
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
        <ToggleGroup
          aria-label="Rest"
          value={[String(value)]}
          onValueChange={(next) => {
            // Pressing the current one again just closes the sheet.
            if (next[0]) onPick(Number(next[0]));
            onOpenChange(false);
          }}
          className="grid w-full grid-cols-5"
        >
          {REST_OPTIONS.map((s) => (
            <ToggleGroupItem
              key={s}
              value={String(s)}
              size="lg"
              className="type-num bg-secondary aria-pressed:bg-primary-soft aria-pressed:text-primary-strong"
            >
              {s === 0 ? "Off" : formatSeconds(s)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </SheetContent>
    </Sheet>
  );
}
