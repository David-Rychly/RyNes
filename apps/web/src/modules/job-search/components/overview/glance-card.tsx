import type { ReactNode } from "react";
import type { Application } from "@repo/shared/job-search";
import { Card } from "@repo/ui/components/card";
import { cn } from "@repo/ui/lib/utils";
import { stats } from "../../lib";

function Figure({ value, label, accent }: { value: ReactNode; label: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={cn("type-stat", accent && "text-primary-strong")}>{value}</span>
      <span className="type-small text-muted-foreground">{label}</span>
    </div>
  );
}

/** The four numbers at the top. The accent goes to what's still in play. */
export function GlanceCard({ applications, today }: { applications: Application[]; today: string }) {
  const s = stats(applications, today);
  return (
    <Card variant="side" aria-label="At a glance" className="grid grid-cols-2 gap-stack md:grid-cols-4">
      <Figure value={s.inPlay} label="Still in play" accent />
      <Figure value={s.sentLast30} label="Sent in the last 30 days" />
      <Figure value={`${s.replyRate}%`} label="Got a reply" />
      <Figure value={s.offers} label="Offers" />
    </Card>
  );
}
