import { Pencil } from "lucide-react";
import type { Profile, Targets } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { Card, CardAction, CardHeader, CardTitle } from "@repo/ui/components/card";
import { StatValue } from "@/components/dashboard/stat-card";
import { formatKcal, formatKg } from "../../lib";
import { paceLine } from "./pace-line";
import { PlanFigures } from "./plan-figures";
import { PlanHabits } from "./plan-habits";

/** What to eat in a day, when it should get there, and how. */
export function PlanCard({
  profile,
  targets,
  onEdit,
}: {
  profile: Profile;
  targets: Targets;
  onEdit: () => void;
}) {
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>
          <h2>My plan</h2>
        </CardTitle>
        <CardAction>
          <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label="Edit my numbers">
            <Pencil strokeWidth={1.75} />
          </Button>
        </CardAction>
      </CardHeader>
      <StatValue
        value={<span className="text-primary-strong">{formatKcal(profile.dailyKcal)}</span>}
        meta={`a day. You burn about ${formatKcal(targets.burnKcal)}.`}
      />
      <p>{paceLine(formatKg(profile.targetKg), targets)}</p>
      <PlanFigures targets={targets} />
      <PlanHabits fastDay={profile.fastDay} />
    </Card>
  );
}
