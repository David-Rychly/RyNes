"use client";

import { useState } from "react";
import type { MyHealth as Health, ProfileInput } from "@repo/shared/health";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { toast, Toaster } from "@repo/ui/components/sonner";
import type { ActionResult } from "../../lib";
import { PlanCard } from "../plan-card";
import { ProfileForm } from "../profile-form";
import { WeightCard } from "../weight-card";
import { SetupCard } from "./setup-card";

export type MeActions = {
  saveProfile: (input: ProfileInput) => Promise<ActionResult>;
  saveWeight: (day: string, kg: number) => Promise<ActionResult>;
  removeWeight: (day: string) => Promise<ActionResult>;
};

/** The viewer's own part of the page: setup first, then the weight and the plan. */
export function MyHealth({
  health,
  today,
  actions,
}: {
  health: Health;
  today: string;
  actions: MeActions;
}) {
  const [editing, setEditing] = useState(false);
  const { profile, weights, targets } = health;

  /** Says how it went; failures a form doesn't show itself arrive as a toast. */
  async function announce(result: Promise<ActionResult>, done: string, toastFailure = false) {
    const answer = await result;
    if (answer.status === "done") toast.success(done);
    else if (toastFailure) toast.error(answer.error);
    return answer;
  }
  const save = (input: ProfileInput) =>
    announce(actions.saveProfile(input), "Your numbers are saved");

  return (
    <>
      {profile && targets ? (
        <>
          <WeightCard
            weights={weights}
            targetKg={profile.targetKg}
            today={today}
            onSave={(day, kg) => announce(actions.saveWeight(day, kg), "Weigh-in saved")}
            onRemove={(day) => void announce(actions.removeWeight(day), "Weigh-in removed", true)}
          />
          <PlanCard profile={profile} targets={targets} onEdit={() => setEditing(true)} />
          <Dialog open={editing} onOpenChange={setEditing}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>My numbers</DialogTitle>
                <DialogDescription>Only you see these.</DialogDescription>
              </DialogHeader>
              <ProfileForm
                profile={profile}
                needsWeight={false}
                onSave={save}
                onDone={() => setEditing(false)}
                onCancel={() => setEditing(false)}
              />
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <SetupCard profile={profile} needsWeight={weights.length === 0} onSave={save} />
      )}
      <Toaster />
    </>
  );
}
