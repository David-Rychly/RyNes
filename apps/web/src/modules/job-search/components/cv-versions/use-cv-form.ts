import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Cv, CvInput } from "@repo/shared/job-search";
import type { ActionResult } from "../../lib";
import { cvFormSchema } from "./cv-form-schema";
import { uploadCv, type CreateUpload } from "./upload-cv";

export type CvActions = {
  createUpload: CreateUpload;
  save: (id: string | null, input: CvInput) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** The CV form. A new file is uploaded only on save, then the version is saved with its address. */
export function useCvForm(cv: Cv | null, today: string, actions: CvActions, onDone: () => void) {
  const form = useForm({
    resolver: zodResolver(cvFormSchema(cv !== null)),
    defaultValues: { file: null, addedOn: cv?.addedOn ?? today, description: cv?.description ?? "" },
  });
  const [step, setStep] = useState<"uploading" | "saving" | null>(null);
  const [, startTransition] = useTransition();

  const save = form.handleSubmit(({ file, addedOn, description }) => {
    // Set before the transition: an update inside it would only show once the save is over.
    setStep(file ? "uploading" : "saving");
    startTransition(async () => {
      try {
        const url = file ? await uploadCv(file, actions.createUpload) : cv!.url;
        setStep("saving");
        const fileName = file?.name ?? cv!.fileName;
        const result = await actions.save(cv?.id ?? null, {
          description: description || fileName,
          addedOn,
          fileName,
          sizeBytes: file?.size ?? cv!.sizeBytes,
          url,
        });
        if (result.status === "failed") form.setError("root", { message: result.error });
        else onDone();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Couldn't upload the file.";
        form.setError("root", { message });
      } finally {
        setStep(null);
      }
    });
  });

  return { form, step, save };
}
