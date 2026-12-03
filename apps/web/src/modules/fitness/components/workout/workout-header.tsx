import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@repo/ui/components/button";

/** 754 seconds as "12:34", 3754 as "1:02:34". */
const elapsed = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

/** The workout's name, clock and progress, with Finish. It stays at the top while scrolling. */
export function WorkoutHeader({
  name,
  startedAt,
  now,
  done,
  total,
  onFinish,
}: {
  name: string;
  startedAt: string;
  now: number;
  done: number;
  total: number;
  onFinish: () => void;
}) {
  const seconds = Math.max(0, Math.floor((now - Date.parse(startedAt)) / 1000));
  return (
    <header className="sticky top-0 z-10 -mx-4 flex items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Back to Fitness, the workout keeps going"
        nativeButton={false}
        render={<Link href="/fitness" />}
      >
        <ChevronDown strokeWidth={1.75} />
      </Button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate type-h3">{name}</h1>
        <p className="type-small text-muted-foreground">
          <span className="type-num">{elapsed(seconds)}</span>, {done} of {total} sets
        </p>
      </div>
      <Button type="button" onClick={onFinish}>
        Finish
      </Button>
    </header>
  );
}
