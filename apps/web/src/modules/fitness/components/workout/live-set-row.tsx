import { Check, X } from "lucide-react";
import type { SetTarget, Tracking } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { cn } from "@repo/ui/lib/utils";
import { SET_FIELDS } from "../../constants";
import { formatSet, showNumber, type LiveSet } from "../../lib";

/** One set: its number, last time's, the two numbers to fill in, done, and remove. */
export function LiveSetRow({
  name,
  label,
  set,
  last,
  tracking,
  onChange,
  onToggle,
  onRemove,
}: {
  /** The exercise's name, for the fields' labels. */
  name: string;
  /** "W" for a warm-up, else the set's number. */
  label: string;
  set: LiveSet;
  last: SetTarget | undefined;
  tracking: Tracking;
  onChange: (patch: Partial<LiveSet>) => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const which = label === "W" ? "warm-up set" : `set ${label}`;
  return (
    <div className={cn("contents", set.done && "[&>*]:text-muted-foreground")}>
      <span className="type-num text-center text-muted-foreground">{label}</span>
      <span className="truncate type-small type-num text-subtle">{formatSet(last, tracking)}</span>
      {SET_FIELDS[tracking].map(({ field, label: heading }) => (
        <Input
          key={field}
          inputMode={field === "kg" ? "decimal" : "numeric"}
          aria-label={`${heading}, ${which} of ${name}`}
          value={set[field]}
          placeholder={showNumber(last?.[field] ?? null)}
          onChange={(e) => onChange({ [field]: e.target.value })}
          className={cn("type-num", set.done && "bg-primary-soft")}
        />
      ))}
      <Button
        type="button"
        variant={set.done ? "default" : "secondary"}
        size="icon"
        aria-label={`Done, ${which} of ${name}`}
        aria-pressed={set.done}
        onClick={onToggle}
      >
        <Check strokeWidth={2} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Remove ${which} of ${name}`}
        onClick={onRemove}
      >
        <X strokeWidth={1.75} />
      </Button>
    </div>
  );
}
