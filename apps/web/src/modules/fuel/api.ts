import "server-only";
import { GasStationList, type GasStation } from "@repo/shared/fuel";
import { apiFetch } from "@/lib/api";

async function get(path: string): Promise<GasStation[]> {
  const res = await apiFetch(`/api/fuel${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return GasStationList.parse(await res.json());
}

/** The latest price at each station. */
export const fetchGasStations = () => get("/prices/latest");

/** Every price ever recorded. */
export const fetchGasPriceHistory = () => get("/prices");
