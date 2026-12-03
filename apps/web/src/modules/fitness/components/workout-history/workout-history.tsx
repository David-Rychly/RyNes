import Link from "next/link";
import { History } from "lucide-react";
import type { WorkoutPage } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Card, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { byMonth, plural } from "../../lib";
import { WorkoutRow } from "../workout-row";

/**
 * Every finished workout, newest first, a card per month. Older ones come a page at a time; `older` says this
 * page isn't the first, so it links back to the newest.
 */
export function WorkoutHistory({ page, older }: { page: WorkoutPage; older?: boolean }) {
  if (page.workouts.length === 0) {
    return (
      <EmptyState
        size="page"
        icon={<History />}
        title={older ? "No older workouts" : "No workouts yet"}
        description="Start one from a template on the Fitness page. It shows up here once it's finished."
        action={
          <Button
            nativeButton={false}
            render={<Link href={older ? "/fitness/workouts" : "/fitness"} />}
          >
            {older ? "Back to the newest" : "Go to Fitness"}
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex max-w-2xl flex-col gap-stack">
      {byMonth(page.workouts).map(({ month, workouts }) => (
        <Card key={month} variant="side" className="gap-2 p-card" role="group" aria-label={month}>
          <div className="flex items-baseline justify-between gap-3">
            <CardTitle>{month}</CardTitle>
            <span className="type-small text-muted-foreground">
              {plural(workouts.length, "workout")}
            </span>
          </div>
          <ul>
            {workouts.map((w) => (
              <WorkoutRow key={w.id} workout={w} />
            ))}
          </ul>
        </Card>
      ))}
      <div className="flex gap-2">
        {older ? (
          <Button variant="ghost" nativeButton={false} render={<Link href="/fitness/workouts" />}>
            Newest
          </Button>
        ) : null}
        {page.next ? (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/fitness/workouts?before=${encodeURIComponent(page.next)}`} />}
          >
            Older workouts
          </Button>
        ) : null}
      </div>
    </div>
  );
}
