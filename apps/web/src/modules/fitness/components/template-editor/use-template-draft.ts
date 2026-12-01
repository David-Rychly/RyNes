"use client";

import { useState } from "react";
import type { Exercise, Template } from "@repo/shared/fitness";
import {
  keepLinked,
  linkAt,
  planExercise,
  toTemplateDraft,
  type DraftExercise,
  type TemplateDraft,
} from "../../lib";

/** The editor's draft and the changes it allows. `open` is the exercise whose sets are shown. */
export function useTemplateDraft(template: Template | null) {
  const [draft, setDraft] = useState<TemplateDraft>(() => toTemplateDraft(template));
  const [open, setOpen] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const change = (update: (d: TemplateDraft) => TemplateDraft) => {
    setDraft(update);
    setDirty(true);
  };
  const changeExercises = (update: (list: DraftExercise[]) => DraftExercise[]) =>
    change((d) => ({ ...d, exercises: update(d.exercises) }));

  return {
    draft,
    dirty,
    open,
    /** Shows one exercise's sets, or hides them when it's already shown. */
    toggle: (key: string) => setOpen((k) => (k === key ? null : key)),
    setName: (name: string) => change((d) => ({ ...d, name })),
    setNote: (note: string) => change((d) => ({ ...d, note })),
    /** Adds exercises at the end, showing the sets of the first one added. */
    add(exercises: Exercise[]) {
      const planned = exercises.map(planExercise);
      changeExercises((list) => [...list, ...planned]);
      setOpen(planned[0]?.key ?? null);
    },
    update: (key: string, patch: Partial<DraftExercise>) =>
      changeExercises((list) => list.map((e) => (e.key === key ? { ...e, ...patch } : e))),
    remove: (key: string) => changeExercises((list) => keepLinked(list, (e) => e.key !== key)),
    /** Joins the exercise at `i` to the one above into a superset, or splits them. */
    link: (i: number, linked: boolean) => changeExercises((list) => linkAt(list, i, linked)),
    /** Moves an exercise one place up (-1) or down (1). Supersets keep their places; it moves in or out of them. */
    move: (key: string, by: -1 | 1) =>
      changeExercises((list) => {
        const from = list.findIndex((e) => e.key === key);
        const to = from + by;
        if (from < 0 || to < 0 || to >= list.length) return list;
        const next = [...list];
        [next[from], next[to]] = [next[to]!, next[from]!];
        return next.map((e, i) => ({ ...e, supersetWithPrevious: list[i]!.supersetWithPrevious }));
      }),
    saved: () => setDirty(false),
  };
}

export type TemplateDraftState = ReturnType<typeof useTemplateDraft>;
