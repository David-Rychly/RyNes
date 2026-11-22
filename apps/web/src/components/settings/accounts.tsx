"use client";

import { useActionState, useState, type ReactNode } from "react";
import { CircleCheck, CircleX, KeyRound, UserPlus, UserRoundX, UsersRound } from "lucide-react";
import type { Role, User } from "@repo/shared/auth";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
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
import { EmptyState } from "@repo/ui/components/empty-state";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { Loading, SkeletonRows } from "@repo/ui/components/skeleton";
import type { AccountFormState } from "@/core/users/actions";

type FormAction = (prev: AccountFormState, form: FormData) => Promise<AccountFormState>;

export type AccountActions = {
  add: FormAction;
  setPassword: (id: string, prev: AccountFormState, form: FormData) => Promise<AccountFormState>;
  remove: (id: string) => Promise<AccountFormState>;
};

const ROLES: { value: Role; label: string }[] = [
  { value: "member", label: "Family" },
  { value: "guest", label: "Guest" },
  { value: "admin", label: "Admin" },
];
const roleLabel = (role: Role) => ROLES.find((r) => r.value === role)?.label ?? role;

const IDLE: AccountFormState = { status: "idle" };

/** The admin's list of everyone who can sign in, with adding people and setting passwords. */
export function AccountsCard({
  users,
  currentUserId,
  actions,
}: {
  users: User[];
  currentUserId: string;
  actions: AccountActions;
}) {
  const onlyYou = users.length <= 1;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Family accounts</CardTitle>
        <CardDescription>Who can sign in. You pick their password and tell them.</CardDescription>
        {onlyYou ? null : (
          <CardAction>
            <AddAccount action={actions.add} />
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <ul>
          {users.map((user) => (
            <AccountRow key={user.id} user={user} isYou={user.id === currentUserId} actions={actions} />
          ))}
        </ul>
        {onlyYou ? (
          <EmptyState
            className="border-t pt-4"
            icon={<UsersRound />}
            title="Only you so far"
            description="Add the family, or a guest who just needs to look around."
            action={<AddAccount action={actions.add} />}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}

function AccountRow({ user, isYou, actions }: { user: User; isYou: boolean; actions: AccountActions }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t py-3.5 first:border-t-0">
      <Avatar className="size-9">
        <AvatarFallback className="text-sm">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="truncate font-semibold">{user.name}</span>
          {isYou ? <span className="type-small text-muted-foreground">(you)</span> : null}
        </span>
        <span className="type-small truncate text-muted-foreground">{user.email}</span>
      </div>
      <Badge>{roleLabel(user.role)}</Badge>
      <div className="flex gap-1">
        <SetPassword user={user} action={(prev, form) => actions.setPassword(user.id, prev, form)} />
        {isYou ? null : <RemoveAccount user={user} action={() => actions.remove(user.id)} />}
      </div>
    </li>
  );
}

// Each dialog's form is mounted only while it's open, so it starts clean every time.

function AddAccount({ action }: { action: FormAction }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus strokeWidth={1.75} />
          Add someone
        </Button>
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
export function AddAccountFormView({ state, pending }: { state: AccountFormState; pending: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Add someone</DialogTitle>
        <DialogDescription>They sign in with this email and the password you pick here.</DialogDescription>
      </DialogHeader>
      <Field id="account-name" label="Name">
        <Input id="account-name" name="name" autoComplete="off" required maxLength={80} />
      </Field>
      <Field id="account-email" label="Email">
        <Input id="account-email" name="email" type="email" autoComplete="off" required />
      </Field>
      <Field id="account-role" label="Role" hint="Only admins can see and change accounts.">
        <Select name="role" defaultValue="member">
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

function SetPassword({ user, action }: { user: User; action: FormAction }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Set a new password for ${user.name}`}>
          <KeyRound strokeWidth={1.75} />
          <span className="max-sm:sr-only">Password</span>
        </Button>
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
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </>
      ) : (
        <>
          <PasswordField hint="At least 8 characters. It's shown as you type." />
          <FormFooter state={state} pending={pending} submit="Change password" pendingText="Changing…" />
        </>
      )}
    </div>
  );
}

function RemoveAccount({ user, action }: { user: User; action: () => Promise<AccountFormState> }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Remove ${user.name}`}>
          <UserRoundX strokeWidth={1.75} />
          <span className="max-sm:sr-only">Remove</span>
        </Button>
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

function RemoveAccountForm({ name, action }: { name: string; action: () => Promise<AccountFormState> }) {
  const [state, formAction, pending] = useActionState(action, IDLE);
  return (
    <form action={formAction}>
      <RemoveAccountView name={name} state={state} pending={pending} />
    </form>
  );
}

/** Confirms removing someone. */
export function RemoveAccountView({ name, state, pending }: { name: string; state: AccountFormState; pending: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Remove {name}?</DialogTitle>
        <DialogDescription>
          They&apos;re signed out on every device and can&apos;t sign in again. You can add them back later.
        </DialogDescription>
      </DialogHeader>
      <FormFooter state={state} pending={pending} submit="Remove" pendingText="Removing…" destructive />
    </div>
  );
}

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="type-small text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function PasswordField({ hint }: { hint: string }) {
  return (
    <Field id="account-password" label="Password" hint={hint}>
      <Input
        id="account-password"
        name="password"
        type="text"
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="none"
        required
        minLength={8}
        className="type-num"
      />
    </Field>
  );
}

function FormFooter({
  state,
  pending,
  submit,
  pendingText,
  destructive,
}: {
  state: AccountFormState;
  pending: boolean;
  submit: string;
  pendingText: string;
  destructive?: boolean;
}) {
  return (
    <>
      {!pending && state.status === "failed" ? (
        <p role="alert" className="type-small inline-flex items-start gap-1.5 text-destructive">
          <CircleX className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          {state.error}
        </p>
      ) : null}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="ghost">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" variant={destructive ? "destructive" : "default"} disabled={pending}>
          {pending ? pendingText : submit}
        </Button>
      </DialogFooter>
    </>
  );
}

/** While the list loads. Fades in late, so it never flashes for people who don't get the card at all. */
export function AccountsCardSkeleton() {
  return (
    <Loading label="Loading family accounts">
      <Card>
        <CardHeader>
          <CardTitle>Family accounts</CardTitle>
          <CardDescription>Who can sign in. You pick their password and tell them.</CardDescription>
        </CardHeader>
        <CardContent>
          <SkeletonRows rows={3} />
        </CardContent>
      </Card>
    </Loading>
  );
}
