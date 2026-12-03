import { CirclePlay } from "lucide-react";
import type { Exercise } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { videoLink } from "../../lib";

/** The picture or animation when there is one, and a way to a video of the move. */
export function ExerciseMedia({ exercise }: { exercise: Exercise }) {
  return (
    <div className="flex flex-col gap-3">
      {exercise.imageUrl ? (
        // A link people paste from anywhere: next/image would need every host listed up front.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={exercise.imageUrl}
          alt={`${exercise.name}, how the move looks`}
          className="aspect-video w-full rounded-lg border bg-surface-side object-contain"
        />
      ) : null}
      <Button
        variant="outline"
        className="w-full sm:w-fit"
        nativeButton={false}
        render={<a href={videoLink(exercise)} target="_blank" rel="noreferrer" />}
      >
        <CirclePlay strokeWidth={1.75} />
        {exercise.videoUrl ? "Watch how to do it" : "Find a video on YouTube"}
      </Button>
    </div>
  );
}
