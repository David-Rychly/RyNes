"use client";

import { Controller, useWatch } from "react-hook-form";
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
  const { form, step, save } = useCvForm(cv, today, actions, onDone);
  const { register, control, formState, trigger } = form;
  const { errors } = formState;
  const file = useWatch({ control, name: "file" });
  const fileLabel = file?.name ?? cv?.fileName ?? null;
  const busy = step !== null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{cv ? "Edit CV version" : "Upload a CV version"}</CardTitle>
      </CardHeader>
      <form noValidate className="flex flex-col gap-4" onSubmit={save}>
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <Field id="cv-file" label="File" error={errors.file?.message}>
            <label className="relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border border-dashed border-input bg-secondary px-3.5 py-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
              <Upload aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
              <span className="min-w-0 break-words">
                {fileLabel
                  ? `${fileLabel}${cv && !file ? " (choose a file to replace it)" : ""}`
                  : "Choose a PDF or Word file"}
              </span>
              <Controller
                control={control}
                name="file"
                render={({ field }) => (
                  <input
                    id="cv-file"
                    type="file"
                    accept={ACCEPTED_CV_TYPES}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    onChange={(e) => {
                      field.onChange(e.target.files?.[0] ?? null);
                      void trigger("file"); // Say straight away when the file can't be a CV.
                    }}
                    aria-invalid={!!errors.file || undefined}
                    aria-describedby={errors.file ? "cv-file-error" : undefined}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                )}
              />
            </label>
          </Field>
          <Field id="cv-date" label="Date" error={errors.addedOn?.message}>
            <Input
              id="cv-date"
              type="date"
              aria-invalid={!!errors.addedOn || undefined}
              aria-describedby={errors.addedOn ? "cv-date-error" : undefined}
              {...register("addedOn")}
            />
          </Field>
        </div>
        <Field id="cv-description" label="Description" error={errors.description?.message}>
          <Textarea
            id="cv-description"
            rows={2}
            className="min-h-0"
            placeholder="What makes this version different, e.g. fullstack angle, Next.js project first"
            aria-invalid={!!errors.description || undefined}
            aria-describedby={errors.description ? "cv-description-error" : undefined}
            {...register("description")}
          />
        </Field>
        {!busy && errors.root ? <ErrorLine>{errors.root.message}</ErrorLine> : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>
            {step ? BUSY[step] : "Save CV version"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone} disabled={busy}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
