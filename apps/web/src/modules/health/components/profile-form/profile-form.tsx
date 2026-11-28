"use client";

import { useState, useTransition } from "react";
import type { Profile, ProfileInput } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";
import { parseProfile, toProfileDraft, type ActionResult } from "../../lib";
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
  const [draft, setDraft] = useState(() => toProfileDraft(profile));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const change = (patch: Partial<typeof draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setError(null);
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = parseProfile(draft, needsWeight);
        if (!parsed.success)
          return setError(parsed.error.issues[0]?.message ?? "Check the details.");
        startTransition(async () => {
          const result = await onSave(parsed.data);
          if (result.status === "failed") setError(result.error);
          else onDone?.();
        });
      }}
    >
      <BodyFields draft={draft} onChange={change} />
      <GoalFields draft={draft} onChange={change} needsWeight={needsWeight} />
      {error ? <ErrorLine>{error}</ErrorLine> : null}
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
  );
}
