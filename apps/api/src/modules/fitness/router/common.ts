import { requireRole } from "../../../core/auth/middleware";

/** Guests can look, not change. */
export const familyOnly = requireRole("admin", "member");

export { parse } from "../../../core/parse";
