import "server-only";
import { IpResponse } from "@repo/shared/health";
import { API_URL } from "@/lib/api";

/** The API server's public outbound IP. */
export async function fetchServerIp(): Promise<string> {
  const res = await fetch(`${API_URL}/health/ip`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return IpResponse.parse(await res.json()).ip;
}
