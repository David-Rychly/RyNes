import { logIn, type SignInState } from "./actions";

/** True only in `next dev` with DEV_LOGIN_EMAIL and DEV_LOGIN_PASSWORD set in the root .env.local. */
export function devLoginEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    !!process.env.DEV_LOGIN_EMAIL &&
    !!process.env.DEV_LOGIN_PASSWORD
  );
}

/** Local development only: signs in with the account from .env.local, without typing it. */
export async function devSignIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  "use server";
  if (!devLoginEnabled()) return { status: "failed", error: "Dev sign-in is off.", email: "" };
  return logIn(process.env.DEV_LOGIN_EMAIL!, process.env.DEV_LOGIN_PASSWORD!, form.get("next"));
}
