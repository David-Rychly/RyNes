/** Signed fields from the `createCvUpload` action. */
export type SignedUpload = { uploadUrl: string; fields: Record<string, string> };
export type CreateUpload = (fileName: string) => Promise<SignedUpload | { error: string }>;

export const ACCEPTED_CV_TYPES = ".pdf,.doc,.docx";
const EXTENSIONS = /\.(pdf|docx?)$/i;
/** Cloudinary's free plan turns down files over 10 MB. */
const MAX_BYTES = 10 * 1024 * 1024;

/** Why this file can't be a CV, or null when it can. */
export function checkCvFile(file: File): string | null {
  if (!EXTENSIONS.test(file.name)) return "Choose a PDF or Word file.";
  if (file.size > MAX_BYTES) return "That file is over 10 MB. Save a smaller PDF and try again.";
  return null;
}

/** Uploads the file from the browser straight to Cloudinary and returns where it's kept. */
export async function uploadCv(file: File, createUpload: CreateUpload): Promise<string> {
  const upload = await createUpload(file.name);
  if ("error" in upload) throw new Error(upload.error);

  const body = new FormData();
  body.append("file", file);
  for (const [key, value] of Object.entries(upload.fields)) body.append(key, value);

  const response = await fetch(upload.uploadUrl, { method: "POST", body }).catch(() => null);
  const result = (await response?.json().catch(() => null)) as {
    secure_url?: string;
    error?: { message?: string };
  } | null;
  if (!response?.ok || !result?.secure_url) {
    throw new Error(result?.error?.message ?? "Couldn't upload the file. Try again in a moment.");
  }
  return result.secure_url;
}
