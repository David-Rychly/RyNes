"use client";

import { useEffect } from "react";
import { Timer } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { formatSeconds } from "../../lib";

/** The rest countdown after a set, with more time and skip. The phone buzzes when it runs out. */
export function RestBanner({
  restUntil,
  now,
  onAdd,
  onSkip,
}: {
  restUntil: number | null;
  now: number;
  onAdd: () => void;
  onSkip: () => void;
}) {
  const left = restUntil === null ? 0 : Math.ceil((restUntil - now) / 1000);
  // Only right at the end, not when a workout reopens long after its timer ran out.
  const justEnded = restUntil !== null && left <= 0 && now - restUntil < 2000;

  useEffect(() => {
    if (justEnded) navigator.vibrate?.([200, 100, 200]);
  }, [justEnded]);

  if (left <= 0) return null;
  return (
    <div
      role="status"
      className="sticky top-[4.5rem] z-10 flex items-center gap-3 rounded-lg bg-primary-soft px-4 py-2 text-primary-strong"
    >
      <Timer aria-hidden className="size-5" strokeWidth={1.75} />
      <p className="flex-1 font-semibold">
        <span className="type-num">{formatSeconds(left)}</span> rest
      </p>
      <Button type="button" variant="ghost" size="sm" onClick={onAdd}>
        +30 s
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
        Skip
      </Button>
    </div>
  );
}
