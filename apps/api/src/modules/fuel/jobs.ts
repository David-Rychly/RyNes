import type { RequestHandler } from "express";
import { BrowserCheckError } from "./scraper";
import { fuelService } from "./service";

/**
 * Daily price fetch, called by Vercel Cron (see apps/api/vercel.json) with GET and
 * `Authorization: Bearer $CRON_SECRET`. Without CRON_SECRET set, only local development may call it.
 */
export const fetchPricesJob: RequestHandler = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const allowed = secret
    ? req.headers.authorization === `Bearer ${secret}`
    : process.env.NODE_ENV !== "production";
  if (!allowed) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    res.json(await fuelService.fetchAndStorePrices());
  } catch (err) {
    // Say why plainly, in the cron log and to the manual "Fetch now" button, instead of a generic 500.
    console.error(err);
    const message = err instanceof Error ? err.message : String(err);
    res.status(err instanceof BrowserCheckError ? 502 : 500).json({ error: message });
  }
};
