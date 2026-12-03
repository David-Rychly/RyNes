import "server-only";
import { getConfig, sign, unixTime } from "./config";

/** How long a signed link works: long enough to open, too short to be worth passing around. */
const LINK_SECONDS = 5 * 60;

/** The account, delivery type and public id in a stored delivery link, or null when it isn't one of ours. */
function parseDeliveryUrl(url: string, cloudName: string) {
  const match =
    /^https:\/\/res\.cloudinary\.com\/([^/]+)\/raw\/(upload|authenticated)\/(?:s--[^/]+--\/)?(?:v\d+\/)?(.+)$/.exec(
      url,
    );
  if (!match || match[1] !== cloudName) return null;
  return { type: match[2]!, publicId: decodeURIComponent(match[3]!) };
}

/**
 * A link that serves a stored file for the next few minutes, signed with the API secret, per
 * https://cloudinary.com/documentation/control_access_to_media (private download URL). The file comes straight
 * from Cloudinary. `download` saves it instead of opening it. Files uploaded before they were made private are
 * public, and keep their own link. Null when the link isn't one of ours or the env vars are missing.
 */
export function signedDownloadUrl(storedUrl: string, download: boolean): string | null {
  const config = getConfig();
  const file = config && parseDeliveryUrl(storedUrl, config.cloudName);
  if (!config || !file) return null;
  if (file.type === "upload") return storedUrl;

  const now = unixTime();
  const params: Record<string, string> = {
    attachment: String(download),
    expires_at: String(now + LINK_SECONDS),
    public_id: file.publicId,
    timestamp: String(now),
    type: file.type,
  };
  const query = new URLSearchParams({
    ...params,
    api_key: config.apiKey,
    signature: sign(params, config.apiSecret),
  });
  return `https://api.cloudinary.com/v1_1/${config.cloudName}/raw/download?${query}`;
}
