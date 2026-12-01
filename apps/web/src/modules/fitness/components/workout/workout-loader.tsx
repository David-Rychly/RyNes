"use client";

import dynamic from "next/dynamic";
import { WorkoutSkeleton } from "./workout-skeleton";

/**
 * The workout screen, rendered in the browser only: it starts from the workout kept on the phone, which the
 * server can't see.
 */
export const WorkoutLoader = dynamic(
  () => import("./workout-screen").then((m) => m.WorkoutScreen),
  {
    ssr: false,
    loading: () => <WorkoutSkeleton />,
  },
);
