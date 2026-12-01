"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@repo/ui/components/sheet";
import { BARS, distinctWeights, formatNumber, platesPerSide } from "../../lib";
import { Toggle } from "../toggle";

const BAR_OPTIONS = Object.fromEntries(BARS.map((b) => [String(b), { label: `${b} kg bar` }]));

/** What to load on each side of the bar for each weight of the exercise, heaviest plate first. */
export function PlatesSheet({
  name,
  weights,
  open,
  onOpenChange,
}: {
  name: string;
  /** The sets' weights, in order; empty ones are skipped. */
  weights: (number | null)[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [bar, setBar] = useState(String(BARS[0]));
  const totals = distinctWeights(weights);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-4 overflow-y-auto px-4 pb-6">
        <SheetHeader className="px-0">
          <SheetTitle>Plates for {name.toLowerCase()}</SheetTitle>
          <SheetDescription>On each side of the bar.</SheetDescription>
        </SheetHeader>
        <Toggle label="Bar" options={BAR_OPTIONS} value={bar} onChange={setBar} wide />
        {totals.length === 0 ? (
          <p className="text-muted-foreground">Type a weight in a set first.</p>
        ) : (
          <ul className="flex flex-col">
            {totals.map((total) => (
              <PlateRow key={total} total={total} bar={Number(bar)} />
            ))}
          </ul>
        )}
      </SheetContent>
    </Sheet>
  );
}

function PlateRow({ total, bar }: { total: number; bar: number }) {
  const load = platesPerSide(total, bar);
  const words = !load
    ? "Lighter than the bar"
    : load.plates.length === 0
      ? "Just the bar"
      : load.plates.map(formatNumber).join(" + ");
  return (
    <li className="flex items-center gap-3 border-t py-row first:border-t-0">
      <span className="type-num w-16 shrink-0 font-semibold">{formatNumber(total)} kg</span>
      <span className="min-w-0 flex-1">
        <span className="type-num block">{words}</span>
        {load && load.left > 0 ? (
          <span className="type-small block text-warning">
            {formatNumber(load.left)} kg a side can&apos;t be made with these plates
          </span>
        ) : null}
      </span>
      <span aria-hidden className="flex h-14 shrink-0 items-center">
        <span className="h-2 w-3 rounded-l-sm bg-surface-3" />
        {load?.plates.map((p, i) => (
          <span
            key={i}
            className="mr-px w-2 rounded-sm bg-primary"
            style={{ height: `${Math.round(14 + (p / 25) * 42)}px` }}
          />
        ))}
        <span className="h-2 w-4 rounded-r-sm bg-surface-3" />
      </span>
    </li>
  );
}
