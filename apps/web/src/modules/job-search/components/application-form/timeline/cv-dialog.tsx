import { useState } from "react";
import Link from "next/link";
import { useController } from "react-hook-form";
import type { Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import { cn } from "@repo/ui/lib/utils";
import { formatDate, type ApplicationDraft } from "../../../lib";

const NONE = { id: "", description: "No CV", meta: "Nothing was attached, or you don't remember." };

/** A Change button and the dialog with every CV version to pick from, and a link to upload a new one. */
export function CvDialog({ cvs, today }: { cvs: Cv[]; today: string }) {
  const { field } = useController<ApplicationDraft, "cvId">({ name: "cvId" });
  const [open, setOpen] = useState(false);
  const options = [
    ...cvs.map((c) => ({ id: c.id, description: c.description, meta: `${c.fileName}, ${formatDate(c.addedOn, today)}` })),
    NONE,
  ];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>Change</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle id="cv-choice-label">CV version sent</DialogTitle>
          <DialogDescription>Pick the one that went with this application.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-labelledby="cv-choice-label" className="flex max-h-96 flex-col gap-2 overflow-y-auto">
          {options.map((o) => {
            const checked = (field.value ?? "") === o.id;
            return (
              <label
                key={o.id || "none"}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                  checked ? "border-primary-strong bg-primary-soft" : "border-transparent bg-card hover:bg-secondary",
                )}
              >
                <input
                  type="radio"
                  name="cv-version"
                  value={o.id}
                  checked={checked}
                  onChange={() => field.onChange(o.id || null)}
                  className="mt-0.5 size-4.5 shrink-0 accent-primary"
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="type-body-strong">{o.description}</span>
                  <span className="type-small break-words text-muted-foreground">{o.meta}</span>
                </span>
              </label>
            );
          })}
        </div>
        <DialogFooter className="items-center sm:justify-between">
          <Link href="/job-search/cvs" className="font-semibold text-primary-strong hover:underline">
            Upload a new version
          </Link>
          <DialogClose render={<Button type="button" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
