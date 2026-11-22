import type { RequestHandler, Response } from "express";
import type { Role, User } from "@repo/shared/auth";
import { verifyToken } from "@repo/shared/auth-token";
import { usersService } from "../users/service";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Locals {
      /** Set by `authenticate` for every signed-in request. */
      user?: User;
    }
  }
}

export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set. Add it to the .env file in the repo root.");
  return secret;
}

/** The signed-in user. Only call it behind `authenticate`. */
export function currentUser(res: Response): User {
  const user = res.locals.user;
  if (!user) throw new Error("currentUser() called on a route that isn't behind authenticate");
  return user;
}

// Job routes (/api/<id>/jobs/...) are called by Vercel Cron, which can't sign in. Each guards itself with
// CRON_SECRET instead.
const JOB_ROUTE = /^\/[^/]+\/jobs\//;

/**
 * Lets a request through only with `Authorization: Bearer <token>` for a user who still exists. Looking the user
 * up each time means a removed account is locked out at once, and a role change applies at once.
 */
export const authenticate: RequestHandler = async (req, res, next) => {
  if (JOB_ROUTE.test(req.path)) return next();

  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;
  const claims = token ? await verifyToken(token, jwtSecret()) : null;
  const user = claims ? await usersService.findById(claims.sub) : undefined;
  if (!user) {
    res.status(401).json({ error: "Sign in first." });
    return;
  }
  res.locals.user = user;
  next();
};

/** For routes only some roles may use. Goes after `authenticate`. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) {
      res.status(403).json({ error: "Your account can't do that." });
      return;
    }
    next();
  };
}
