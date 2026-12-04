"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, KeyRound } from "lucide-react";
import { SetPassword as SetPasswordSchema, type User } from "@repo/shared/auth";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import type { AccountFormState } from "@/core/users/actions";
import { FormFooter, PasswordField } from "./form-parts";

type Action = (values: SetPasswordSchema) => Promise<AccountFormState>;

/** The Password button and its dialog. */
export function SetPassword({ user, action }: { user: User; action: Action }) {
  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="ghost" aria-label={`Set a new password for ${user.name}`} />}
      >
        <KeyRound strokeWidth={1.75} />
        <span className="max-sm:sr-only">Password</span>
      </DialogTrigger>
      <DialogContent>
        <SetPasswordForm name={user.name} action={action} />
      </DialogContent>
    </Dialog>
  );
}

/** A new password for one person. Stays open when done, to say it worked. */
export function SetPasswordForm({ name, action }: { name: string; action: Action }) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(SetPasswordSchema),
    defaultValues: { password: "" },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const result = await action(values);
      if (result.status === "failed") setError("root", { message: result.error });
      else setDone(true);
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>New password for {name}</DialogTitle>
        <DialogDescription>Their old password stops working straight away.</DialogDescription>
      </DialogHeader>
      {done ? (
        <>
          <p role="status" className="inline-flex items-start gap-1.5 text-success">
            <CircleCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            Password changed. Let {name} know the new one.
          </p>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
          </DialogFooter>
        </>
      ) : (
        <>
          <PasswordField
            hint="At least 8 characters. It's shown as you type."
            error={errors.password?.message}
            {...register("password")}
          />
          <FormFooter
            error={errors.root?.message}
            pending={pending}
            submit="Change password"
            pendingText="Changing…"
          />
        </>
      )}
    </form>
  );
}
