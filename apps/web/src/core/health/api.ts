import "server-only";
import { IpResponse } from "@repo/shared/health";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

/** The API server's public outbound IP. */
export async function fetchServerIp(): Promise<string> {
  const res = await fetch(`${API_URL}/health/ip`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return IpResponse.parse(await res.json()).ip;
}
