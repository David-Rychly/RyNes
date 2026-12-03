"use client";

import { useState, useTransition } from "react";
import { Download, ExternalLink, FileText, Pencil } from "lucide-react";
import type { Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { ErrorLine } from "@/components/form/field";
import { formatDate, formatSize, plural, type ActionResult } from "../../lib";

/** One CV version: what it is, the file, how it did, and its buttons. */
export function CvRow({
  cv,
  replyRate,
  today,
  onEdit,
  remove,
}: {
  cv: Cv;
  /** Share of the applications that sent it which got a reply, or null when none did. */
  replyRate: number | null;
  today: string;
  onEdit: () => void;
  remove: (id: string) => Promise<ActionResult>;
}) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const file = `/job-search/cvs/${encodeURIComponent(cv.id)}/file`;
  const used = `used in ${plural(cv.usedBy, "application")}${replyRate === null ? "" : `, ${replyRate}% got a reply`}`;

  return (
    <li className="flex flex-wrap items-center gap-4 border-t py-row first:border-t-0">
      <span
        aria-hidden
        className="grid size-11 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground"
      >
        <FileText className="size-6" strokeWidth={1.75} />
      </span>
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-0.5">
        <span className="type-body-strong">{cv.description}</span>
        <span className="type-small break-words text-muted-foreground">
          {cv.fileName}, {formatSize(cv.sizeBytes)}
        </span>
        <span className="type-small type-num text-muted-foreground">
          Added {formatDate(cv.addedOn, today)}, {used}
        </span>
        {error ? <ErrorLine>{error}</ErrorLine> : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {/* Browsers show PDFs themselves; a Word file can only be saved. */}
        {/\.pdf$/i.test(cv.fileName) ? (
          <Button asChild variant="outline" size="sm">
            <a
              href={file}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${cv.fileName}`}
            >
              <ExternalLink strokeWidth={1.75} />
              Open
            </a>
          </Button>
        ) : null}
        <Button asChild variant="outline" size="sm">
          <a href={`${file}?download=1`} aria-label={`Download ${cv.fileName}`}>
            <Download strokeWidth={1.75} />
            Download
          </a>
        </Button>
        <Button variant="outline" size="sm" onClick={onEdit} aria-label={`Edit ${cv.description}`}>
          <Pencil strokeWidth={1.75} />
          Edit
        </Button>
        {cv.usedBy === 0 ? (
          <Button
            variant="destructive"
            size="sm"
            disabled={pending}
            onClick={() => {
              if (!confirm) return setConfirm(true);
              startTransition(async () => {
                const result = await remove(cv.id);
                if (result.status === "failed") setError(result.error);
              });
            }}
          >
            {pending ? "Deleting…" : confirm ? "Yes, delete it" : "Delete"}
          </Button>
        ) : null}
      </div>
    </li>
  );
}
