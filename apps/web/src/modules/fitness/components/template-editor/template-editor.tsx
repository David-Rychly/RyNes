"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { Exercise, Template, TemplateInput } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { toast, Toaster } from "@repo/ui/components/sonner";
import { ErrorLine } from "@/components/form/field";
import { parseTemplate, type ActionResult, type CreatedResult } from "../../lib";
import { ExercisePicker } from "../exercise-picker";
import { EditorFooter } from "./editor-footer";
import { PlannedList } from "./planned-list";
import { TemplateFields } from "./template-fields";
import { useTemplateDraft } from "./use-template-draft";

export type TemplateActions = {
  save: (id: string | null, input: TemplateInput) => Promise<CreatedResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** Makes a template (`template` null) or changes one of the person's own. */
export function TemplateEditor({
  template,
  exercises,
  actions,
}: {
  template: Template | null;
  /** The list to add exercises from. */
  exercises: Exercise[];
  actions: TemplateActions;
}) {
  const router = useRouter();
  const state = useTemplateDraft(template);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();

  const save = () => {
    const parsed = parseTemplate(state.draft);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the details.");
    startTransition(async () => {
      const result = await actions.save(template?.id ?? null, parsed.data);
      if (result.status === "failed") return setError(result.error);
      state.saved();
      toast.success(`${parsed.data.name} saved`);
      if (!template) router.replace(`/fitness/templates/${result.id}`);
    });
  };

  const remove = () => {
    if (!template) return;
    if (!confirmRemove) return setConfirmRemove(true);
    startTransition(async () => {
      const result = await actions.remove(template.id);
      if (result.status === "failed") setError(result.error);
      else router.push("/fitness");
    });
  };

  return (
    <form
      noValidate
      className="flex max-w-2xl flex-col gap-stack"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      onChange={() => setError(null)}
    >
      <TemplateFields
        name={state.draft.name}
        note={state.draft.note}
        onName={state.setName}
        onNote={state.setNote}
      />
      <PlannedList state={state} />
      <Button type="button" variant="outline" onClick={() => setPicking(true)}>
        <Plus strokeWidth={1.75} />
        Add exercises
      </Button>
      {error ? <ErrorLine>{error}</ErrorLine> : null}
      <EditorFooter
        isNew={!template}
        dirty={state.dirty}
        pending={pending}
        confirmRemove={confirmRemove}
        onRemove={remove}
      />
      <ExercisePicker
        open={picking}
        onOpenChange={setPicking}
        exercises={exercises}
        onPick={state.add}
      />
      <Toaster />
    </form>
  );
}
