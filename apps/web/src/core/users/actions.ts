"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { CreateUser, SetPassword } from "@repo/shared/auth";
import { requireAdmin } from "@/core/auth/session";
import { apiErrorMessage, apiFetch } from "@/lib/api";

export type AccountFormState = { status: "idle" } | { status: "done" } | { status: "failed"; error: string };

/** Sends one change to the API and turns whatever happens into a state the form can show. */
async function send(path: string, init: RequestInit): Promise<AccountFormState> {
  // Anyone can post to a server action, so each one checks the role itself.
  await requireAdmin();
  try {
    const res = await apiFetch(path, init);
    if (!res.ok) return { status: "failed", error: await apiErrorMessage(res) };
    refresh();
    return { status: "done" };
  } catch (err) {
    unstable_rethrow(err);
    return { status: "failed", error: "Couldn't reach the server. Try again in a moment." };
  }
}

/** The add-someone form's values, checked again here: the browser's check can be skipped. */
export async function addAccount(values: CreateUser): Promise<AccountFormState> {
  const parsed = CreateUser.safeParse(values);
  if (!parsed.success) return { status: "failed", error: parsed.error.issues[0]?.message ?? "Check the details." };
  return send("/api/users", { method: "POST", body: JSON.stringify(parsed.data) });
}

export async function setAccountPassword(
  id: string,
  _prev: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const parsed = SetPassword.safeParse({ password: form.get("password") });
  if (!parsed.success) return { status: "failed", error: parsed.error.issues[0]?.message ?? "Check the password." };
  return send(`/api/users/${encodeURIComponent(id)}/password`, { method: "PUT", body: JSON.stringify(parsed.data) });
}

export async function removeAccount(id: string): Promise<AccountFormState> {
  return send(`/api/users/${encodeURIComponent(id)}`, { method: "DELETE" });
}
