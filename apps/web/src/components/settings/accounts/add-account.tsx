"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Dialog, DialogContent, DialogTrigger } from "@repo/ui/components/dialog";
import { AddAccountForm } from "./add-account-form";
import type { AccountActions } from "./types";

/** The Add someone button and its dialog. The form is mounted only while open, so it starts clean. */
export function AddAccount({ action }: { action: AccountActions["add"] }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <UserPlus strokeWidth={1.75} />
        Add someone
      </DialogTrigger>
      <DialogContent>
        <AddAccountForm action={action} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
