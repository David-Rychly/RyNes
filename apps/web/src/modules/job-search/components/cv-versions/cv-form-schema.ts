import { z } from "zod";
import { DayKey } from "@repo/shared/days";
import { checkCvFile } from "./upload-cv";

/**
 * The CV form: a file picked in the browser (needed unless the version already has one), the day,
 * and a description, which falls back to the file's name when left empty.
 */
export const cvFormSchema = (hasFile: boolean) =>
  z.object({
    file: z
      .custom<File | null>((v) => v === null || v instanceof File)
      .superRefine((file, ctx) => {
        const problem = file ? checkCvFile(file) : hasFile ? null : "Choose the CV file first.";
        if (problem) ctx.addIssue({ code: "custom", message: problem });
      }),
    addedOn: DayKey,
    description: z.string().trim().max(200, "Keep it under 200 characters."),
  });

export type CvFormValues = z.input<ReturnType<typeof cvFormSchema>>;
