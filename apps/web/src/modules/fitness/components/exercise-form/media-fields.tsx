import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { ExerciseDraft } from "../../lib";

/** Links to a video and a picture or animation of the move. */
export function MediaFields({
  draft,
  onChange,
}: {
  draft: ExerciseDraft;
  onChange: (patch: Partial<ExerciseDraft>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field id="exercise-video" label="Video link" optional>
        <Input
          id="exercise-video"
          type="url"
          inputMode="url"
          value={draft.videoUrl}
          onChange={(e) => onChange({ videoUrl: e.target.value })}
          placeholder="https://youtube.com/…"
        />
      </Field>
      <Field id="exercise-image" label="Picture or animation link" optional>
        <Input
          id="exercise-image"
          type="url"
          inputMode="url"
          value={draft.imageUrl}
          onChange={(e) => onChange({ imageUrl: e.target.value })}
          placeholder="https://…/move.gif"
        />
      </Field>
    </div>
  );
}
