"use client";

import { useActionState, useState } from "react";
import { UserRoundX } from "lucide-react";
import type { User } from "@repo/shared/auth";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import type { AccountFormState } from "@/core/users/actions";
import { FormFooter } from "./form-parts";
import { IDLE } from "./types";

/** The Remove button and its confirm dialog. */
export function RemoveAccount({
  user,
  action,
}: {
  user: User;
  action: () => Promise<AccountFormState>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="ghost" aria-label={`Remove ${user.name}`} />}
      >
        <UserRoundX strokeWidth={1.75} />
        <span className="max-sm:sr-only">Remove</span>
      </DialogTrigger>
      <DialogContent>
        <RemoveAccountForm
          name={user.name}
          action={async () => {
            const next = await action();
            if (next.status === "done") setOpen(false);
            return next;
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function RemoveAccountForm({
  name,
  action,
}: {
  name: string;
  action: () => Promise<AccountFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction}>
      <RemoveAccountView name={name} state={state} pending={pending} />
    </form>
  );
}

/** Confirms removing someone. */
export function RemoveAccountView({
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
        <DialogTitle>Remove {name}?</DialogTitle>
        <DialogDescription>
          They&apos;re signed out on every device and can&apos;t sign in again. You can add them
          back later.
        </DialogDescription>
      </DialogHeader>
      <FormFooter
        error={state.status === "failed" ? state.error : undefined}
        pending={pending}
        submit="Remove"
        pendingText="Removing…"
        destructive
      />
    </div>
  );
}
