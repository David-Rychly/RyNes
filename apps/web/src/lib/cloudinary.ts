import "server-only";

import { createHash } from "node:crypto";

// Files go from the browser straight to Cloudinary. The server only signs each upload, so the API secret never
// leaves it and the browser can't change where the file goes.

/** Everything the browser needs for one signed upload. */
export type SignedUpload = {
  uploadUrl: string;
  /** Sent as multipart form fields next to `file`. */
  fields: Record<string, string>;
};

/** Cloudinary folders an upload may go to. */
export const UPLOAD_FOLDERS = ["family-app/job-search/cvs"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

function getConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

/**
 * Signs an upload of a document (PDF, Word) per https://cloudinary.com/documentation/authentication_signatures:
 * every param except file/api_key/resource_type, sorted, joined as a query string, plus the secret, SHA-1. It's
 * uploaded as a `raw` file, which Cloudinary serves as it is (free accounts don't serve PDFs uploaded as images).
 * The stored name keeps the file's own name plus a random suffix. Null when the env vars are missing.
 */
export function signFileUpload(folder: UploadFolder): SignedUpload | null {
  const config = getConfig();
  if (!config) return null;

  const params: Record<string, string> = {
    folder,
    timestamp: String(Math.floor(Date.now() / 1000)),
    unique_filename: "true",
    use_filename: "true",
  };
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  const signature = createHash("sha1")
    .update(toSign + config.apiSecret)
    .digest("hex");

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/raw/upload`,
    fields: { ...params, api_key: config.apiKey, signature },
  };
}
