"use client";

import { useState } from "react";
import type { WeightEntry } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { WeighInRow } from "./weigh-in-row";

const SHORT = 5;

/** Every weigh-in, newest first, with the change since the one before. */
export function WeightHistory({
  weights,
  onRemove,
}: {
  weights: WeightEntry[];
  onRemove: (day: string) => void;
}) {
  const [all, setAll] = useState(false);
  const newest = weights
    .map((w, i) => ({ ...w, change: i === 0 ? null : w.kg - weights[i - 1]!.kg }))
    .reverse();

  return (
    <div className="flex flex-col gap-1">
      <h3 className="type-label text-muted-foreground">Weigh-ins</h3>
      <ul>
        {(all ? newest : newest.slice(0, SHORT)).map((w) => (
          <WeighInRow
            key={w.day}
            day={w.day}
            kg={w.kg}
            change={w.change}
            onRemove={() => onRemove(w.day)}
          />
        ))}
      </ul>
      {newest.length > SHORT ? (
        <Button variant="link" size="sm" className="self-start px-0" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${newest.length}`}
        </Button>
      ) : null}
    </div>
  );
}
