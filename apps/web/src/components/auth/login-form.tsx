"use client";

import { useActionState } from "react";
import { CircleX, LogIn } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import type { SignInState } from "@/core/auth/actions";

type SignInAction = (prev: SignInState, form: FormData) => Promise<SignInState>;

/** Signs in, then returns to the page the proxy sent you away from (`?next=`). */
export function LoginForm({ action }: { action: SignInAction }) {
  const [state, formAction, pending] = useActionState((prev: SignInState, form: FormData) => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next) form.set("next", next);
    return action(prev, form);
  }, { status: "idle" });

  return (
    <form action={formAction}>
      <LoginFormView state={state} pending={pending} />
    </form>
  );
}

/** The fields and what the last try said. Kept apart so stories can show every state. */
export function LoginFormView({ state, pending }: { state: SignInState; pending: boolean }) {
  const failed = !pending && state.status === "failed";
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.status === "failed" ? state.email : undefined}
          aria-invalid={failed || undefined}
          aria-describedby={failed ? "sign-in-error" : undefined}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={failed || undefined}
          aria-describedby={failed ? "sign-in-error" : undefined}
        />
      </div>
      {failed ? (
        <p id="sign-in-error" role="alert" className="type-small inline-flex items-start gap-1.5 text-destructive">
          <CircleX className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="mt-1">
        <LogIn strokeWidth={1.75} />
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </div>
  );
}
