import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";

/** A planned exercise's name and what it is, with buttons to move it and take it out. */
export function PlannedHeader({
  name,
  meta,
  isFirst,
  isLast,
  onMove,
  onRemove,
}: {
  name: string;
  meta: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <div className="min-w-0 flex-1">
        <h3 className="type-h3">{name}</h3>
        <p className="type-small text-muted-foreground">{meta}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${name} up`}
        disabled={isFirst}
        onClick={() => onMove(-1)}
      >
        <ArrowUp strokeWidth={1.75} />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${name} down`}
        disabled={isLast}
        onClick={() => onMove(1)}
      >
        <ArrowDown strokeWidth={1.75} />
      </Button>
      <Button variant="ghost" size="icon" aria-label={`Remove ${name}`} onClick={onRemove}>
        <Trash2 strokeWidth={1.75} />
      </Button>
    </div>
  );
}
