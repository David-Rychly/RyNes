import { useState, useTransition } from "react";
import type { Cv, CvInput } from "@repo/shared/job-search";
import type { ActionResult } from "../../lib";
import { checkCvFile, uploadCv, type CreateUpload } from "./upload-cv";

export type CvActions = {
  createUpload: CreateUpload;
  save: (id: string | null, input: CvInput) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** The CV form's state. A new file is uploaded only on save, then the version is saved with its address. */
export function useCvForm(cv: Cv | null, today: string, actions: CvActions, onDone: () => void) {
  const [file, setFile] = useState<File | null>(null);
  const [addedOn, setAddedOn] = useState(cv?.addedOn ?? today);
  const [description, setDescription] = useState(cv?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [step, setStep] = useState<"uploading" | "saving" | null>(null);
  const [, startTransition] = useTransition();

  return {
    file,
    addedOn,
    description,
    error,
    fileError,
    step,
    fileLabel: file?.name ?? cv?.fileName ?? null,
    pickFile(next: File | null) {
      setFileError(next ? checkCvFile(next) : null);
      setFile(next);
    },
    setAddedOn,
    setDescription,
    save() {
      if (!file && !cv) return setFileError("Choose the CV file first.");
      if (file && checkCvFile(file)) return;
      setError(null);
      startTransition(async () => {
        try {
          setStep(file ? "uploading" : "saving");
          const url = file ? await uploadCv(file, actions.createUpload) : cv!.url;
          setStep("saving");
          const fileName = file?.name ?? cv!.fileName;
          const input = {
            description: description.trim() || fileName,
            addedOn,
            fileName,
            sizeBytes: file?.size ?? cv!.sizeBytes,
            url,
          };
          const result = await actions.save(cv?.id ?? null, input);
          if (result.status === "failed") setError(result.error);
          else onDone();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Couldn't upload the file.");
        } finally {
          setStep(null);
        }
      });
    },
  };
}
