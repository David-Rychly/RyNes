"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Exercise, Template } from "@repo/shared/fitness";
import {
  keepLinked,
  linkAt,
  planExercise,
  TemplateDraftSchema,
  toTemplateDraft,
  type DraftExercise,
} from "../../lib";

/**
 * The editor's form and the changes to its list of exercises. `open` is the exercise whose sets
 * are shown. Changes that reorder the list replace it whole, so each card remounts at its new place.
 */
export function useTemplateForm(template: Template | null) {
  const form = useForm({
    resolver: zodResolver(TemplateDraftSchema),
    defaultValues: toTemplateDraft(template),
  });
  const list = useFieldArray({ control: form.control, name: "exercises" });
  const [open, setOpen] = useState<string | null>(null);

  const change = (update: (list: DraftExercise[]) => DraftExercise[]) =>
    list.replace(update(form.getValues("exercises")));

  return {
    form,
    /** The exercises as last laid out; read live values with `useWatch`. */
    fields: list.fields,
    open,
    /** Shows one exercise's sets, or hides them when it's already shown. */
    toggle: (key: string) => setOpen((k) => (k === key ? null : key)),
    /** Adds exercises at the end, showing the sets of the first one added. */
    add(exercises: Exercise[]) {
      const planned = exercises.map(planExercise);
      list.append(planned);
      setOpen(planned[0]?.key ?? null);
    },
    remove: (key: string) => change((all) => keepLinked(all, (e) => e.key !== key)),
    /** Joins the exercise at `i` to the one above into a superset, or splits them. */
    link: (i: number, linked: boolean) => change((all) => linkAt(all, i, linked)),
    /** Moves an exercise one place up (-1) or down (1). Supersets keep their places; it moves in or out of them. */
    move: (key: string, by: -1 | 1) =>
      change((all) => {
        const from = all.findIndex((e) => e.key === key);
        const to = from + by;
        if (from < 0 || to < 0 || to >= all.length) return all;
        const next = [...all];
        [next[from], next[to]] = [next[to]!, next[from]!];
        return next.map((e, i) => ({ ...e, supersetWithPrevious: all[i]!.supersetWithPrevious }));
      }),
  };
}

export type TemplateEditorState = ReturnType<typeof useTemplateForm>;
