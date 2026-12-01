"use client";

import { useEffect, useState } from "react";
import { BellRing, Timer, Volume2, VolumeX } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { formatSeconds } from "../../lib";
import { beep, setSoundOn, soundOn } from "./rest-sound";

/** How long "rest's over" stays up after the timer runs out. */
const OVER_MS = 5000;

/**
 * The rest countdown after a set, with a bar of how much is left, less or more time, and skip. When it runs out the
 * phone buzzes and beeps, and the banner says so for a moment.
 */
export function RestBanner({
  restUntil,
  restLength,
  now,
  onAdd,
  onSkip,
}: {
  restUntil: number | null;
  restLength: number | null;
  now: number;
  onAdd: (seconds: number) => void;
  onSkip: () => void;
}) {
  // The workout only runs in the browser, so the phone's setting can be read at once.
  const [sound, setSound] = useState(soundOn);
  const left = restUntil === null ? 0 : Math.ceil((restUntil - now) / 1000);
  // Only right at the end, not when a workout reopens long after its timer ran out.
  const over = restUntil !== null && left <= 0 && now - restUntil < OVER_MS;
  const justEnded = over && now - restUntil! < 2000;

  useEffect(() => {
    if (!justEnded) return;
    navigator.vibrate?.([200, 100, 200]);
    beep();
  }, [justEnded]);

  if (over)
    return (
      <div className="sticky top-[4.5rem] z-10 flex items-center gap-3 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground">
        <BellRing aria-hidden className="size-5" strokeWidth={1.75} />
        <p role="status">Rest&apos;s over. Next set.</p>
      </div>
    );
  if (left <= 0) return null;
  const share = restLength ? Math.min(1, (left * 1000) / restLength) : 1;
  const toggleSound = () => {
    setSoundOn(!sound);
    setSound(!sound);
  };

  return (
    <div className="sticky top-[4.5rem] z-10 overflow-hidden rounded-lg bg-primary-soft text-primary-strong">
      <div className="flex items-center gap-1 py-1 pr-1 pl-4">
        <Timer aria-hidden className="mr-2 size-5 shrink-0" strokeWidth={1.75} />
        <p role="status" className="flex-1 font-semibold">
          <span className="type-num">{formatSeconds(left)}</span> rest
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={sound ? "Beep when rest is over: on" : "Beep when rest is over: off"}
          aria-pressed={sound}
          onClick={toggleSound}
        >
          {sound ? <Volume2 strokeWidth={1.75} /> : <VolumeX strokeWidth={1.75} />}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => onAdd(-15)}>
          −15
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => onAdd(15)}>
          +15
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
          Skip
        </Button>
      </div>
      <div aria-hidden className="h-1 bg-primary/15">
        <div
          className="h-full bg-primary transition-[width] duration-1000 ease-linear"
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </div>
  );
}
