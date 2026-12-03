"use client";

import { useActionState, useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import type { AccountFormState } from "@/core/users/actions";
import { Field, FormFooter, PasswordField } from "./form-parts";
import { IDLE, ROLES, type FormAction } from "./types";

/** The Add someone button and its dialog. The form is mounted only while open, so it starts clean. */
export function AddAccount({ action }: { action: FormAction }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <UserPlus strokeWidth={1.75} />
        Add someone
      </DialogTrigger>
      <DialogContent>
        <AddAccountForm
          action={async (prev, form) => {
            const next = await action(prev, form);
            if (next.status === "done") setOpen(false);
            return next;
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function AddAccountForm({ action }: { action: FormAction }) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction}>
      <AddAccountFormView state={state} pending={pending} />
    </form>
  );
}

/** The new-account fields. Kept apart so stories can show every state. */
export function AddAccountFormView({
  state,
  pending,
}: {
  state: AccountFormState;
  pending: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Add someone</DialogTitle>
        <DialogDescription>
          They sign in with this email and the password you pick here.
        </DialogDescription>
      </DialogHeader>
      <Field id="account-name" label="Name">
        <Input id="account-name" name="name" autoComplete="off" required maxLength={80} />
      </Field>
      <Field id="account-email" label="Email">
        <Input id="account-email" name="email" type="email" autoComplete="off" required />
      </Field>
      <Field id="account-role" label="Role" hint="Only admins can see and change accounts.">
        <Select name="role" items={ROLES} defaultValue="member">
          <SelectTrigger id="account-role" className="w-full">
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
      </Field>
      <PasswordField hint="At least 8 characters. It's shown as you type, so you can read it out to them." />
      <FormFooter state={state} pending={pending} submit="Add account" pendingText="Adding…" />
    </div>
  );
}
