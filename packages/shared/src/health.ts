import { z } from "zod";

export const HealthResponse = z.object({
  status: z.literal("ok"),
  uptime: z.number(),
  timestamp: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponse>;

/** A public IP address, as api.ipify.org reports it. */
export const IpResponse = z.object({ ip: z.string() });
export type IpResponse = z.infer<typeof IpResponse>;
