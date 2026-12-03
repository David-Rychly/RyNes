"use client";

import { Download, ExternalLink, FileText, Pencil } from "lucide-react";
import type { Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { formatDate, formatSize, plural, type ActionResult } from "../../lib";
import { DeleteDialog } from "../delete-dialog";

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
      </div>
      <div className="flex flex-wrap gap-2">
        {/* Browsers show PDFs themselves; a Word file can only be saved. */}
        {/\.pdf$/i.test(cv.fileName) ? (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <a
                href={file}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${cv.fileName}`}
              />
            }
          >
            <ExternalLink strokeWidth={1.75} />
            Open
          </Button>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<a href={`${file}?download=1`} aria-label={`Download ${cv.fileName}`} />}
        >
          <Download strokeWidth={1.75} />
          Download
        </Button>
        <Button variant="outline" size="sm" onClick={onEdit} aria-label={`Edit ${cv.description}`}>
          <Pencil strokeWidth={1.75} />
          Edit
        </Button>
        {/* Only a version no application used can go. */}
        {cv.usedBy === 0 ? (
          <DeleteDialog
            title={`Delete ${cv.description}?`}
            description={`${cv.fileName} goes from your CV versions. No application used it, so nothing else changes.`}
            remove={() => remove(cv.id)}
            trigger={{ label: "Delete", ariaLabel: `Delete ${cv.description}` }}
          />
        ) : null}
      </div>
    </li>
  );
}
