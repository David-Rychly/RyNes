"use client";

import { useActionState } from "react";
import { CircleCheck, KeyRound } from "lucide-react";
import type { User } from "@repo/shared/auth";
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
import { IDLE, type FormAction } from "./types";

/** The Password button and its dialog. */
export function SetPassword({ user, action }: { user: User; action: FormAction }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="ghost" aria-label={`Set a new password for ${user.name}`} />
        }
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

function SetPasswordForm({ name, action }: { name: string; action: FormAction }) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction}>
      <SetPasswordFormView name={name} state={state} pending={pending} />
    </form>
  );
}

/** A new password for one person. Stays open when done, to say it worked. */
export function SetPasswordFormView({
  name,
  state,
  pending,
}: {
  name: string;
  state: AccountFormState;
  pending: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>New password for {name}</DialogTitle>
        <DialogDescription>Their old password stops working straight away.</DialogDescription>
      </DialogHeader>
      {state.status === "done" ? (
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
          <PasswordField hint="At least 8 characters. It's shown as you type." required minLength={8} />
          <FormFooter
            error={state.status === "failed" ? state.error : undefined}
            pending={pending}
            submit="Change password"
            pendingText="Changing…"
          />
        </>
      )}
    </div>
  );
}
