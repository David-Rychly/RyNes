import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { GuideSlug } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { GuideThumb } from "../guide-thumb";

/** A planned exercise's drawing, name and what it is, with buttons to move it and take it out. */
export function PlannedHeader({
  name,
  guide,
  meta,
  isFirst,
  isLast,
  onMove,
  onRemove,
}: {
  name: string;
  guide: GuideSlug | null;
  meta: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <GuideThumb slug={guide} size="md" className="mr-2" />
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
