"use client";

import { useMemo, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Profile, ProfileInput } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";
import { profileDraftSchema, toProfileDraft, type ActionResult } from "../../lib";
import { BodyFields } from "./body-fields";
import { GoalFields } from "./goal-fields";

/** The person's numbers, for the first setup and for changing them later. */
export function ProfileForm({
  profile,
  needsWeight,
  onSave,
  onDone,
  onCancel,
}: {
  profile: Profile | null;
  /** True until there's a first weigh-in. */
  needsWeight: boolean;
  onSave: (input: ProfileInput) => Promise<ActionResult>;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const schema = useMemo(() => profileDraftSchema(needsWeight), [needsWeight]);
  const form = useForm({ resolver: zodResolver(schema), defaultValues: toProfileDraft(profile) });
  const [pending, startTransition] = useTransition();

  const onSubmit = form.handleSubmit((input) =>
    startTransition(async () => {
      const result = await onSave(input);
      if (result.status === "failed") form.setError("root", { message: result.error });
      else onDone?.();
    }),
  );

  const rootError = form.formState.errors.root?.message;
  return (
    <FormProvider {...form}>
      <form noValidate className="flex flex-col gap-5" onSubmit={onSubmit}>
        <BodyFields />
        <GoalFields needsWeight={needsWeight} />
        {!pending && rootError ? <ErrorLine>{rootError}</ErrorLine> : null}
        <div className="flex justify-end gap-3">
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save my numbers"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
