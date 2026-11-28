"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { formatDay } from "@/lib/days";
import { formatKg } from "../../lib";

const changeFormat = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

/** One weigh-in. Removing it takes a second press. */
export function WeighInRow({
  day,
  kg,
  change,
  onRemove,
}: {
  day: string;
  kg: number;
  /** Since the weigh-in before; null for the first. */
  change: number | null;
  onRemove: () => void;
}) {
  const [confirm, setConfirm] = useState(false);

  return (
    <li className="flex min-h-11 items-center gap-3 border-t first:border-t-0">
      <span className="type-small flex-1 text-muted-foreground">{formatDay(day)}</span>
      <span className="type-num">{formatKg(kg)}</span>
      <span className="type-small type-num w-12 text-right text-muted-foreground">
        {change === null ? "Start" : changeFormat.format(change)}
      </span>
      {confirm ? (
        <Button
          variant="destructive"
          size="sm"
          onClick={onRemove}
          onBlur={() => setConfirm(false)}
          autoFocus
        >
          Remove
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setConfirm(true)}
          aria-label={`Remove the weigh-in from ${formatDay(day)}`}
        >
          <Trash2 strokeWidth={1.75} />
        </Button>
      )}
    </li>
  );
}
