import { PlanCardSkeleton } from "../plan-card";
import { WeightCardSkeleton } from "../weight-card";

/** The weight and plan cards while they load. */
export function MyHealthSkeleton() {
  return (
    <>
      <WeightCardSkeleton />
      <PlanCardSkeleton />
    </>
  );
}
