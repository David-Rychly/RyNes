"use server";

import { CvInput } from "@repo/shared/job-search";
import { requireAdmin } from "@/core/auth/session";
import { signFileUpload, type SignedUpload } from "@/lib/cloudinary";
import type { ActionResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Signed parameters for uploading one CV file from the browser straight to Cloudinary. */
export async function createCvUpload(fileName: string): Promise<SignedUpload | { error: string }> {
  await requireAdmin();
  if (typeof fileName !== "string" || !fileName.trim() || fileName.length > 200)
    return { error: "Choose the CV file first." };
  const upload = signFileUpload("family-app/job-search/cvs", fileName);
  if (upload) return upload;
  console.error(
    "Cloudinary env vars are not set (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
  );
  return { error: "Uploads aren't set up yet. Add the Cloudinary keys first." };
}

/** Adds a CV version (`id` null) or saves changes to one. */
export async function saveCv(id: string | null, input: CvInput): Promise<ActionResult> {
  const parsed = CvInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
  const path = id ? `/cvs/${encodeURIComponent(id)}` : "/cvs";
  return toResult(
    await send(path, { method: id ? "PUT" : "POST", body: JSON.stringify(parsed.data) }),
  );
}

export async function removeCv(id: string): Promise<ActionResult> {
  return toResult(await send(`/cvs/${encodeURIComponent(id)}`, { method: "DELETE" }));
}
