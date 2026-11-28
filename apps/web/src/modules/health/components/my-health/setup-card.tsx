import type { Profile, ProfileInput } from "@repo/shared/health";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import type { ActionResult } from "../../lib";
import { ProfileForm } from "../profile-form";

/** The first visit: the numbers the plan is worked out from. */
export function SetupCard({
  profile,
  needsWeight,
  onSave,
}: {
  profile: Profile | null;
  needsWeight: boolean;
  onSave: (input: ProfileInput) => Promise<ActionResult>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Set up your numbers</h2>
        </CardTitle>
        <CardDescription>
          For your daily calories and your weight chart. Only you see them.
        </CardDescription>
      </CardHeader>
      <ProfileForm profile={profile} needsWeight={needsWeight} onSave={onSave} />
    </Card>
  );
}
