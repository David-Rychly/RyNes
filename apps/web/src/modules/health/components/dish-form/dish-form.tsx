"use client";

import { useState, useTransition } from "react";
import type { Dish, DishInput, MealSlot } from "@repo/shared/health";
import { parseDish, toDishDraft, type ActionResult } from "../../lib";
import { DishFormView } from "./dish-form-view";

export type DishActions = {
  save: (id: string | null, input: DishInput) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** The form's state: the draft, saving, removing with a confirm step, and the error to show. */
export function DishForm({
  dish,
  slot,
  actions,
  onDone,
}: {
  dish: Dish | null;
  /** The meal a new dish starts ticked for. */
  slot?: MealSlot;
  actions: DishActions;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState(() => toDishDraft(dish, slot));
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.status === "failed") setError(result.error);
      else onDone();
    });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = parseDish(draft);
        if (!parsed.success) setError(parsed.error.issues[0]?.message ?? "Check the details.");
        else run(() => actions.save(dish?.id ?? null, parsed.data));
      }}
    >
      <DishFormView
        draft={draft}
        onChange={(patch) => {
          setDraft((d) => ({ ...d, ...patch }));
          setError(null);
        }}
        isEditing={dish !== null}
        error={error}
        pending={pending}
        confirmRemove={confirmRemove}
        onRemove={() =>
          confirmRemove && dish ? run(() => actions.remove(dish.id)) : setConfirmRemove(true)
        }
        onCancel={onDone}
      />
    </form>
  );
}
