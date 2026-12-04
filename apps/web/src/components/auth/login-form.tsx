"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { LoginRequest } from "@repo/shared/auth";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { ErrorLine, Field } from "@/components/form/field";
import type { SignInState } from "@/core/auth/actions";

type SignInAction = (values: LoginRequest, next: string | null) => Promise<SignInState>;

/** Signs in, then returns to the page the proxy sent you away from (`?next=`). */
export function LoginForm({ action }: { action: SignInAction }) {
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(LoginRequest),
    defaultValues: { email: "", password: "" },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit((values) =>
    // A transition stays pending through the redirect, so the button doesn't flash back.
    startTransition(async () => {
      const next = new URLSearchParams(window.location.search).get("next");
      const result = await action(values, next);
      if (result.status === "failed") setError("root", { message: result.error });
    }),
  );

  const failed = !pending && !!errors.root;
  const describedBy = (field: "email" | "password") =>
    [errors[field] && `${field}-error`, failed && "sign-in-error"].filter(Boolean).join(" ") ||
    undefined;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Field id="email" label="Email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          aria-invalid={!!errors.email || failed || undefined}
          aria-describedby={describedBy("email")}
          {...register("email")}
        />
      </Field>
      <Field id="password" label="Password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password || failed || undefined}
          aria-describedby={describedBy("password")}
          {...register("password")}
        />
      </Field>
      {failed ? <ErrorLine id="sign-in-error">{errors.root?.message}</ErrorLine> : null}
      <Button type="submit" disabled={pending} className="mt-1">
        <LogIn strokeWidth={1.75} />
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
