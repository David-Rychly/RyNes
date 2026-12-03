"use client";

import { useActionState } from "react";
import { CircleX, Wrench } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import type { SignInState } from "@/core/auth/actions";

type SignInAction = (prev: SignInState, form: FormData) => Promise<SignInState>;

/** Local development only: signs in with DEV_LOGIN_EMAIL / DEV_LOGIN_PASSWORD from .env.local. */
export function DevLoginButton({ action }: { action: SignInAction }) {
  const [state, formAction, pending] = useActionState(
    (prev: SignInState, form: FormData) => {
      const next = new URLSearchParams(window.location.search).get("next");
      if (next) form.set("next", next);
      return action(prev, form);
    },
    { status: "idle" },
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <Button type="submit" variant="outline" disabled={pending} className="w-full">
        <Wrench strokeWidth={1.75} />
        {pending ? "Signing in…" : "Dev sign in"}
      </Button>
      {!pending && state.status === "failed" ? (
        <p role="alert" className="type-small inline-flex items-start gap-1.5 text-destructive">
          <CircleX className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
