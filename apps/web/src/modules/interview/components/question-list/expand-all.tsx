"use client";

import { useState } from "react";
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@repo/ui/components/button";

/** Opens or closes every question in the list at once, for reading a topic straight through. */
export function ExpandAll({ listId }: { listId: string }) {
  const [open, setOpen] = useState(false);

  function toggle() {
    const next = !open;
    document.querySelectorAll<HTMLDetailsElement>(`#${listId} > details[data-question]`).forEach((item) => {
      item.open = next;
    });
    setOpen(next);
  }

  const Icon = open ? ChevronsDownUp : ChevronsUpDown;
  return (
    <Button variant="outline" size="sm" onClick={toggle} aria-controls={listId}>
      <Icon strokeWidth={1.75} />
      {open ? "Close all" : "Open all"}
    </Button>
  );
}
