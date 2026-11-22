import type { ReactNode } from "react";
import { CircleX } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { DialogClose, DialogFooter } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import type { AccountFormState } from "@/core/users/actions";

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="type-small text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Shown as typed, so the admin can read it out. */
export function PasswordField({ hint }: { hint: string }) {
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

/** The form's error, then Cancel and the submit button. */
export function FormFooter({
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
