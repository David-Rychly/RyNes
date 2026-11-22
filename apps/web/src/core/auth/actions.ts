"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginResponse } from "@repo/shared/auth";
import { TOKEN_TTL_SECONDS } from "@repo/shared/auth-token";
import { API_URL } from "@/lib/api";
import { safeNext, SESSION_COOKIE } from "./cookie";

export type SignInState = { status: "idle" } | { status: "failed"; error: string; email: string };

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return { status: "failed", error: "Couldn't reach the server. Try again in a moment.", email };
  }
  if (res.status === 401) return { status: "failed", error: "That email and password don't match.", email };
  if (!res.ok) return { status: "failed", error: "Something went wrong on our side. Try again in a moment.", email };

  const { token } = LoginResponse.parse(await res.json());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });
  redirect(safeNext(form.get("next")));
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
