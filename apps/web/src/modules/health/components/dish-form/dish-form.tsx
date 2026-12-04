"use client";

import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Dish, DishInput, MealSlot } from "@repo/shared/health";
import { DishDraftSchema, toDishDraft, type ActionResult } from "../../lib";
import { DishFormView } from "./dish-form-view";

export type DishActions = {
  save: (id: string | null, input: DishInput) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** The form's state: the fields, saving, and removing with a confirm step. */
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
  const form = useForm({
    resolver: zodResolver(DishDraftSchema),
    defaultValues: toDishDraft(dish, slot),
  });
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.status === "failed") form.setError("root", { message: result.error });
      else onDone();
    });

  const onSubmit = form.handleSubmit((input) => run(() => actions.save(dish?.id ?? null, input)));

  function remove() {
    if (!dish) return;
    if (!confirmRemove) return setConfirmRemove(true);
    form.clearErrors("root");
    run(() => actions.remove(dish.id));
  }

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={onSubmit}>
        <DishFormView
          isEditing={dish !== null}
          pending={pending}
          confirmRemove={confirmRemove}
          onRemove={remove}
          onCancel={onDone}
        />
      </form>
    </FormProvider>
  );
}
