import { CirclePlay } from "lucide-react";
import type { Exercise } from "@repo/shared/fitness";
import { cn } from "@repo/ui/lib/utils";
import { buttonVariants } from "@repo/ui/components/button";
import { videoLink } from "../../lib";
import { GuideFrames } from "../guide-frames";

/** The drawings of the move, its own picture when there is one, and a way to a video of it. */
export function ExerciseMedia({ exercise }: { exercise: Exercise }) {
  return (
    <div className="flex flex-col gap-3">
      {exercise.guide ? <GuideFrames slug={exercise.guide} name={exercise.name} /> : null}
      {exercise.imageUrl ? (
        // A link people paste from anywhere: next/image would need every host listed up front.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={exercise.imageUrl}
          alt={`${exercise.name}, how the move looks`}
          className="aspect-video w-full rounded-lg border bg-surface-side object-contain"
        />
      ) : null}
      <a
        href={videoLink(exercise)}
        target="_blank"
        rel="noreferrer"
        className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-fit")}
      >
        <CirclePlay strokeWidth={1.75} />
        {exercise.videoUrl ? "Watch how to do it" : "Find a video on YouTube"}
      </a>
    </div>
  );
}
