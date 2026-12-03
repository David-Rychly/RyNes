"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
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
import { ErrorLine } from "@/components/form/field";
import type { ActionResult } from "../lib";

/** A Delete button and the dialog that asks first. A failure shows in the dialog, and the item stays. */
export function DeleteDialog({
  title,
  description,
  remove,
  onDone,
  trigger,
  defaultOpen = false,
}: {
  title: string;
  description: ReactNode;
  remove: () => Promise<ActionResult>;
  /** After a delete goes through, e.g. leaving a page that's now gone. */
  onDone?: () => void;
  /** The button that opens it. */
  trigger: {
    label: string;
    ariaLabel?: string;
    size?: "sm" | "default";
    disabled?: boolean;
    className?: string;
  };
  /** For stories: start with the dialog open. */
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      const result = await remove();
      if (result.status === "failed") return setError(result.error);
      setOpen(false);
      onDone?.();
    });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={trigger.size ?? "sm"}
          disabled={trigger.disabled}
          className={trigger.className}
          aria-label={trigger.ariaLabel}
        >
          <Trash2 strokeWidth={1.75} />
          {trigger.label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {error ? <ErrorLine>{error}</ErrorLine> : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost" disabled={pending}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" variant="destructive" disabled={pending} onClick={confirm}>
            {pending ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
