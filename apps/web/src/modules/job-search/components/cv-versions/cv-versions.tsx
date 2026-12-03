"use client";

import { useState } from "react";
import { FileText, Upload } from "lucide-react";
import type { Application, Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { percent } from "../../lib";
import { CvForm } from "./cv-form";
import { CvRow } from "./cv-row";
import type { CvActions } from "./use-cv-form";

/** `new` while uploading a version, an id while changing one. */
type Editing = "new" | string | null;

const replyRate = (apps: Application[], cvId: string) => {
  const sent = apps.filter((a) => a.cvId === cvId);
  return sent.length ? percent(sent.filter((a) => a.events.length > 0).length, sent.length) : null;
};

/** Every CV version, newest first, with the form to upload or change one. */
export function CvVersions({
  cvs,
  applications,
  today,
  actions,
  initialEditing = null,
}: {
  cvs: Cv[];
  applications: Application[];
  today: string;
  actions: CvActions;
  initialEditing?: Editing;
}) {
  const [editing, setEditing] = useState<Editing>(initialEditing);
  const close = () => setEditing(null);
  const upload = (
    <Button size="sm" onClick={() => setEditing("new")}>
      <Upload strokeWidth={1.75} />
      Upload CV version
    </Button>
  );

  return (
    <div className="flex flex-col gap-stack">
      {editing ? (
        <CvForm
          key={editing}
          cv={cvs.find((c) => c.id === editing) ?? null}
          today={today}
          actions={actions}
          onDone={close}
        />
      ) : cvs.length > 0 ? (
        <div>{upload}</div>
      ) : null}
      {cvs.length === 0 ? (
        editing ? null : (
          <EmptyState
            size="page"
            icon={<FileText />}
            title="No CV versions yet"
            description="Upload each version once, then pick it when you log an application to see which one gets replies."
            action={upload}
          />
        )
      ) : (
        <Card variant="side" className="py-0">
          <ul>
            {cvs.map((cv) => (
              <CvRow
                key={cv.id}
                cv={cv}
                replyRate={replyRate(applications, cv.id)}
                today={today}
                onEdit={() => setEditing(cv.id)}
                remove={actions.remove}
              />
            ))}
          </ul>
        </Card>
      )}
      {cvs.length > 0 ? (
        <p className="type-small text-muted-foreground">
          A version that an application sent can&apos;t be deleted, so your history stays complete.
        </p>
      ) : null}
    </div>
  );
}
