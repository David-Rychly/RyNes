"use client";

import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateUser } from "@repo/shared/auth";
import { DialogDescription, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { Field, FormFooter, PasswordField } from "./form-parts";
import { ROLES, type AccountActions } from "./types";

const invalid = (error?: { message?: string }, id?: string) => ({
  "aria-invalid": !!error || undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

/** The new-account fields. Checked with `CreateUser` before anything is sent. */
export function AddAccountForm({
  action,
  onDone,
}: {
  action: AccountActions["add"];
  onDone?: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const { register, control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(CreateUser),
    defaultValues: { name: "", email: "", role: "member" as const, password: "" },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const result = await action(values);
      if (result.status === "failed") setError("root", { message: result.error });
      else onDone?.();
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Add someone</DialogTitle>
        <DialogDescription>
          They sign in with this email and the password you pick here.
        </DialogDescription>
      </DialogHeader>
      <Field id="account-name" label="Name" error={errors.name?.message}>
        <Input
          id="account-name"
          autoComplete="off"
          {...invalid(errors.name, "account-name")}
          {...register("name")}
        />
      </Field>
      <Field id="account-email" label="Email" error={errors.email?.message}>
        <Input
          id="account-email"
          type="email"
          autoComplete="off"
          {...invalid(errors.email, "account-email")}
          {...register("email")}
        />
      </Field>
      <Field id="account-role" label="Role" hint="Only admins can see and change accounts.">
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Select items={ROLES} value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="account-role" className="w-full" onBlur={field.onBlur}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <PasswordField
        hint="At least 8 characters. It's shown as you type, so you can read it out to them."
        error={errors.password?.message}
        {...register("password")}
      />
      <FormFooter error={errors.root?.message} pending={pending} submit="Add account" pendingText="Adding…" />
    </form>
  );
}
