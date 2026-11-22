import { Suspense, type ReactNode } from "react";
import { SkeletonCard } from "@repo/ui/components/skeleton";
import { TodayDate } from "@/components/shell/today-date";
import { CardBoundary } from "@/components/states/card-boundary";
import { DASHBOARD_CARDS } from "@/modules/dashboard";

/** Each card loads and fails on its own, so one slow or broken module never blanks the dashboard. */
function CardSlot({ label, rows, children }: { label: string; rows: number; children: ReactNode }) {
  return (
    <CardBoundary label={label} title={`Couldn't load ${label.toLowerCase()}`}>
      <Suspense fallback={<SkeletonCard rows={rows} />}>{children}</Suspense>
    </CardBoundary>
  );
}

export default function Dashboard() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="type-h1">Home</h1>
        <p className="text-muted-foreground">
          <TodayDate />
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-stack md:grid-cols-2 xl:grid-cols-3">
        {DASHBOARD_CARDS.map(({ module, Card, skeletonRows }) => (
          <CardSlot key={module.id} label={module.name} rows={skeletonRows}>
            <Card />
          </CardSlot>
        ))}
      </div>
    </>
  );
}
