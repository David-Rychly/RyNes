import { useFormContext } from "react-hook-form";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { ExerciseDraft } from "../../lib";

/** Links to a video and a picture or animation of the move. */
export function MediaFields() {
  const { register, formState } = useFormContext<ExerciseDraft>();
  const { videoUrl, imageUrl } = formState.errors;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field id="exercise-video" label="Video link" optional error={videoUrl?.message}>
        <Input
          id="exercise-video"
          type="url"
          inputMode="url"
          placeholder="https://youtube.com/…"
          aria-invalid={!!videoUrl || undefined}
          aria-describedby={videoUrl ? "exercise-video-error" : undefined}
          {...register("videoUrl")}
        />
      </Field>
      <Field id="exercise-image" label="Picture or animation link" optional error={imageUrl?.message}>
        <Input
          id="exercise-image"
          type="url"
          inputMode="url"
          placeholder="https://…/move.gif"
          aria-invalid={!!imageUrl || undefined}
          aria-describedby={imageUrl ? "exercise-image-error" : undefined}
          {...register("imageUrl")}
        />
      </Field>
    </div>
  );
}
