"use client";

import { useState, useTransition } from "react";
import { FormProvider } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { Exercise, Template, TemplateInput } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { toast, Toaster } from "@repo/ui/components/sonner";
import { ErrorLine } from "@/components/form/field";
import type { ActionResult, CreatedResult } from "../../lib";
import { ExercisePicker } from "../exercise-picker";
import { EditorFooter } from "./editor-footer";
import { PlannedList } from "./planned-list";
import { TemplateFields } from "./template-fields";
import { useTemplateForm } from "./use-template-form";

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
  const editor = useTemplateForm(template);
  const { form } = editor;
  const [picking, setPicking] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();
  const fail = (error: string) => form.setError("root", { message: error });

  const save = form.handleSubmit((input) =>
    startTransition(async () => {
      const result = await actions.save(template?.id ?? null, input);
      if (result.status === "failed") return fail(result.error);
      form.reset(form.getValues()); // What's saved is the new starting point, so the button says Saved.
      toast.success(`${input.name} saved`);
      if (!template) router.replace(`/fitness/templates/${result.id}`);
    }),
  );

  const remove = () => {
    if (!template) return;
    if (!confirmRemove) return setConfirmRemove(true);
    form.clearErrors("root");
    startTransition(async () => {
      const result = await actions.remove(template.id);
      if (result.status === "failed") fail(result.error);
      else router.push("/fitness");
    });
  };

  const rootError = form.formState.errors.root?.message ?? form.formState.errors.exercises?.root?.message;
  return (
    <FormProvider {...form}>
      <form noValidate className="flex max-w-2xl flex-col gap-stack" onSubmit={save}>
        <TemplateFields />
        <PlannedList editor={editor} />
        <Button type="button" variant="outline" onClick={() => setPicking(true)}>
          <Plus strokeWidth={1.75} />
          Add exercises
        </Button>
        {!pending && rootError ? <ErrorLine>{rootError}</ErrorLine> : null}
        <EditorFooter
          isNew={!template}
          dirty={form.formState.isDirty}
          pending={pending}
          confirmRemove={confirmRemove}
          onRemove={remove}
        />
        <ExercisePicker open={picking} onOpenChange={setPicking} exercises={exercises} onPick={editor.add} />
        <Toaster />
      </form>
    </FormProvider>
  );
}
