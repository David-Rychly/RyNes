import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import type { TemplateSummary } from "@repo/shared/fitness";
import { cn } from "@repo/ui/lib/utils";
import { buttonVariants } from "@repo/ui/components/button";
import { Card, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { Toaster } from "@repo/ui/components/sonner";
import type { CreatedResult } from "../../lib";
import { CopyButton } from "./copy-button";
import { StartButton } from "./start-button";
import { TemplateRow } from "./template-row";

const NEW = "/fitness/templates/new";

/** The person's templates, then the rest of the family's to copy. Guests (no `copy`) only look. */
export function TemplatesCard({
  templates,
  userId,
  copy,
}: {
  templates: TemplateSummary[];
  userId: string;
  copy?: (id: string) => Promise<CreatedResult>;
}) {
  const mine = templates.filter((t) => t.ownerId === userId);
  const family = templates.filter((t) => t.ownerId !== userId);

  return (
    <div className="flex max-w-2xl flex-col gap-stack">
      <Card className="gap-2 p-card">
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Your templates</CardTitle>
          {copy && mine.length ? (
            <Link href={NEW} className={buttonVariants({ variant: "ghost", size: "sm" })}>
              <Plus strokeWidth={1.75} />
              New template
            </Link>
          ) : null}
        </div>
        {mine.length ? (
          <ul>
            {mine.map((t) => (
              <TemplateRow
                key={t.id}
                template={t}
                action={copy ? <StartButton id={t.id} name={t.name} /> : undefined}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<ClipboardList />}
            title="No templates yet"
            description="Plan a day of training once, then start it at the gym with last time's numbers."
            action={
              copy ? (
                <Link href={NEW} className={buttonVariants()}>
                  New template
                </Link>
              ) : undefined
            }
          />
        )}
        {copy ? (
          <Link
            href="/fitness/workout"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "border-dashed border-border-strong",
            )}
          >
            Empty workout
          </Link>
        ) : null}
      </Card>
      {family.length ? (
        <Card variant="side" className="gap-2 p-card">
          <CardTitle>From the family</CardTitle>
          <ul>
            {family.map((t) => (
              <TemplateRow
                key={t.id}
                template={t}
                owner={t.ownerName}
                action={copy ? <CopyButton id={t.id} name={t.name} copy={copy} /> : undefined}
              />
            ))}
          </ul>
        </Card>
      ) : null}
      <Toaster />
    </div>
  );
}
