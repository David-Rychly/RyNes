import { waitUntil } from "@vercel/functions";

/** Runs work after a wait, keeping the request's function alive until it's done. */
export type Later = (ms: number, work: () => Promise<void>) => void;

/**
 * The longest wait the server keeps a function alive for. Vercel stops a function at its max duration (300 s on
 * the Hobby plan), so anything further off isn't sent; the app still beeps while it's open.
 */
export const MAX_WAIT_MS = Number(process.env.NOTIFY_MAX_WAIT_SECONDS ?? 285) * 1000;

/**
 * On Vercel the wait runs inside `waitUntil`, after the answer has gone out; locally, in the long-running server,
 * it's a plain timer. Errors are logged, never thrown: nobody is waiting for them.
 */
export const later: Later = (ms, work) => {
  const done = new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms)))
    .then(work)
    .catch((err) => console.error("Scheduled notification failed", err));
  waitUntil(done);
};
