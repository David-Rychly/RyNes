import "server-only";
import { randomBytes } from "node:crypto";
import { getConfig, sign, unixTime } from "./config";

// Files go from the browser straight to Cloudinary. The server only signs each upload, so the API secret never
// leaves it and the browser can't change where the file goes or who may read it.

/** Everything the browser needs for one signed upload. */
export type SignedUpload = {
  uploadUrl: string;
  /** Sent as multipart form fields next to `file`. */
  fields: Record<string, string>;
};

/** Cloudinary folders an upload may go to. */
export const UPLOAD_FOLDERS = ["family-app/job-search/cvs"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

/** "Životopis 2026 (EN).pdf" → "Zivotopis-2026-EN.pdf": a name that's safe in a link. */
function safeFileName(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  const [base, extension] =
    dot > 0 ? [fileName.slice(0, dot), fileName.slice(dot + 1)] : [fileName, ""];
  const clean = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100);
  const ext = clean(extension).toLowerCase();
  return `${clean(base) || "file"}${ext ? `.${ext}` : ""}`;
}

/**
 * Signs an upload of a private document (PDF, Word). It's a `raw` file, which Cloudinary keeps as it is, of type
 * `authenticated`, so it can only be read through a signed link (see `signedDownloadUrl`). It's stored under the
 * file's own name, which downloads keep, behind a random folder. Null when the env vars are missing.
 */
export function signFileUpload(folder: UploadFolder, fileName: string): SignedUpload | null {
  const config = getConfig();
  if (!config) return null;

  const params: Record<string, string> = {
    folder,
    public_id: `${randomBytes(8).toString("hex")}/${safeFileName(fileName)}`,
    timestamp: String(unixTime()),
    type: "authenticated",
  };
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/raw/upload`,
    fields: { ...params, api_key: config.apiKey, signature: sign(params, config.apiSecret) },
  };
}
