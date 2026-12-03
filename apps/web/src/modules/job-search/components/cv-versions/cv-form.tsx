"use client";

import { Upload } from "lucide-react";
import type { Cv } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { ErrorLine, Field } from "@/components/form/field";
import { ACCEPTED_CV_TYPES } from "./upload-cv";
import { useCvForm, type CvActions } from "./use-cv-form";

const BUSY = { uploading: "Uploading…", saving: "Saving…" };

/** Uploads a new CV version (`cv` null) or changes one; choosing a new file replaces the old one. */
export function CvForm({
  cv,
  today,
  actions,
  onDone,
}: {
  cv: Cv | null;
  today: string;
  actions: CvActions;
  onDone: () => void;
}) {
  const form = useCvForm(cv, today, actions, onDone);
  const busy = form.step !== null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{cv ? "Edit CV version" : "Upload a CV version"}</CardTitle>
      </CardHeader>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          form.save();
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="cv-file" label="File">
            <label className="relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-dashed border-input bg-secondary px-3.5 py-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
              <Upload aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
              <span className="min-w-0 break-words">
                {form.fileLabel
                  ? `${form.fileLabel}${cv && !form.file ? " (choose a file to replace it)" : ""}`
                  : "Choose a PDF or Word file"}
              </span>
              <input
                id="cv-file"
                type="file"
                accept={ACCEPTED_CV_TYPES}
                onChange={(e) => form.pickFile(e.target.files?.[0] ?? null)}
                aria-invalid={form.fileError ? true : undefined}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
            {form.fileError ? <ErrorLine>{form.fileError}</ErrorLine> : null}
          </Field>
          <Field id="cv-date" label="Date">
            <Input id="cv-date" type="date" value={form.addedOn} onChange={(e) => form.setAddedOn(e.target.value)} />
          </Field>
        </div>
        <Field id="cv-description" label="Description">
          <Textarea
            id="cv-description"
            rows={2}
            className="min-h-0"
            value={form.description}
            onChange={(e) => form.setDescription(e.target.value)}
            placeholder="What makes this version different, e.g. fullstack angle, Next.js project first"
            maxLength={200}
          />
        </Field>
        {form.error ? <ErrorLine>{form.error}</ErrorLine> : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>
            {form.step ? BUSY[form.step] : "Save CV version"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone} disabled={busy}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
