import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import type { TemplateSummary } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Card, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { Toaster } from "@repo/ui/components/sonner";
import type { CreatedResult } from "../../lib";
import { CopyButton } from "./copy-button";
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
            <Button asChild variant="ghost" size="sm">
              <Link href={NEW}>
                <Plus strokeWidth={1.75} />
                New template
              </Link>
            </Button>
          ) : null}
        </div>
        {mine.length ? (
          <ul>
            {mine.map((t) => (
              <TemplateRow
                key={t.id}
                template={t}
                action={
                  copy ? (
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={`/fitness/workout?template=${t.id}`}
                        aria-label={`Start ${t.name}`}
                      >
                        Start
                      </Link>
                    </Button>
                  ) : undefined
                }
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
                <Button asChild>
                  <Link href={NEW}>New template</Link>
                </Button>
              ) : undefined
            }
          />
        )}
        {copy ? (
          <Button asChild variant="ghost" className="border border-dashed">
            <Link href="/fitness/workout">Empty workout</Link>
          </Button>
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
