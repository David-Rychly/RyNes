import { Router } from "express";
import { IpResponse, type HealthResponse } from "@repo/shared/health";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const body: HealthResponse = {
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };
  res.json(body);
});

/** The API's public outbound IP: the address other services (mbenzin.cz) see our requests come from. */
healthRouter.get("/ip", async (_req, res) => {
  const upstream = await fetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(5000) });
  if (!upstream.ok) throw new Error(`ipify error ${upstream.status}`);
  const body: IpResponse = IpResponse.parse(await upstream.json());
  res.set("Cache-Control", "no-store").json(body);
});
