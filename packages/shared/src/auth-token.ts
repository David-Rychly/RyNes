import { z } from "zod";
import { Role } from "./auth";

/**
 * The session token: a JWT (HS256) signed with JWT_SECRET. The API signs it at sign-in and checks it on every
 * request; the web's proxy checks it before rendering a page. Web Crypto only, so it runs in Node and in the
 * Next.js proxy alike, with no library.
 */

export const TokenClaims = z.object({
  /** The user's id. */
  sub: z.string(),
  name: z.string(),
  role: Role,
  /** Expiry, seconds since the epoch. */
  exp: z.number(),
});
export type TokenClaims = z.infer<typeof TokenClaims>;

/** How long a sign-in lasts. Long on purpose: this is a family app on our own phones. */
export const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30;

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Always this header. Comparing it whole means a token can't pick its own algorithm ("none", RS256, ...).
const HEADER = toBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));

const keys = new Map<string, Promise<CryptoKey>>();

function hmacKey(secret: string): Promise<CryptoKey> {
  if (secret.length < 32) throw new Error("JWT_SECRET must be at least 32 characters.");
  let key = keys.get(secret);
  if (!key) {
    key = crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"],
    );
    keys.set(secret, key);
  }
  return key;
}

export async function signToken(
  claims: Omit<TokenClaims, "exp">,
  secret: string,
  now = Date.now(),
  ttlSeconds = TOKEN_TTL_SECONDS,
): Promise<string> {
  const exp = Math.floor(now / 1000) + ttlSeconds;
  const payload = toBase64Url(encoder.encode(JSON.stringify({ ...claims, exp })));
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(secret),
    encoder.encode(`${HEADER}.${payload}`),
  );
  return `${HEADER}.${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

/** The token's claims, or null when it's malformed, forged or expired. Never throws for a bad token. */
export async function verifyToken(
  token: string,
  secret: string,
  now = Date.now(),
): Promise<TokenClaims | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts as [string, string, string];
  if (header !== HEADER) return null;
  try {
    // crypto.subtle.verify compares in constant time.
    const valid = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret),
      fromBase64Url(signature),
      encoder.encode(`${header}.${payload}`),
    );
    if (!valid) return null;
    const claims = TokenClaims.safeParse(
      JSON.parse(new TextDecoder().decode(fromBase64Url(payload))),
    );
    if (!claims.success || claims.data.exp * 1000 <= now) return null;
    return claims.data;
  } catch {
    // Not base64url or not JSON: someone made it up.
    return null;
  }
}
