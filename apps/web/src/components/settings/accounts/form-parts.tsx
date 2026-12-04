import type { ComponentProps, ReactNode } from "react";
import { Button } from "@repo/ui/components/button";
import { DialogClose, DialogFooter } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { ErrorLine } from "@/components/form/field";

/** A labelled field with an optional hint. `error` shows as `${id}-error`, for `aria-describedby`. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <ErrorLine id={`${id}-error`}>{error}</ErrorLine> : null}
      {hint ? <p className="type-small text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Shown as typed, so the admin can read it out. Takes `register("password")` or a plain `name`. */
export function PasswordField({
  hint,
  error,
  ...input
}: { hint: string; error?: string } & ComponentProps<typeof Input>) {
  return (
    <Field id="account-password" label="Password" hint={hint} error={error}>
      <Input
        id="account-password"
        name="password"
        type="text"
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="none"
        className="type-num"
        aria-invalid={!!error || undefined}
        aria-describedby={error ? "account-password-error" : undefined}
        {...input}
      />
    </Field>
  );
}

/** The form's error, then Cancel and the submit button. */
export function FormFooter({
  error,
  pending,
  submit,
  pendingText,
  destructive,
}: {
  error?: string;
  pending: boolean;
  submit: string;
  pendingText: string;
  destructive?: boolean;
}) {
  return (
    <>
      {!pending && error ? <ErrorLine>{error}</ErrorLine> : null}
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="ghost" />}>Cancel</DialogClose>
        <Button type="submit" variant={destructive ? "destructive" : "default"} disabled={pending}>
          {pending ? pendingText : submit}
        </Button>
      </DialogFooter>
    </>
  );
}
