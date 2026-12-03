"use client";

import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import { Logo } from "../logo";
import { CloseMenuContext } from "./menu-link";
import { ModuleNav } from "./module-nav";

/**
 * The pages menu below large screens (large ones list the pages in the header, see `PageNav`).
 * `nav`: the module list; by default everyone's, without admin-only modules.
 */
export function FullPageMenu({ nav = <ModuleNav /> }: { nav?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="max-sm:size-11 max-sm:p-0 lg:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu />
        <span className="max-sm:sr-only">Menu</span>
      </DialogTrigger>

      {/* The dialog restyled to cover the screen: no centring, frame or close button of its own. */}
      <DialogContent
        showCloseButton={false}
        className="inset-0 block max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-none bg-background p-0 text-base text-foreground ring-0 duration-200 data-open:zoom-in-100 data-closed:zoom-out-100 sm:max-w-none"
      >
        <CloseMenuContext value={() => setOpen(false)}>
          <div className="mx-auto flex min-h-full max-w-7xl flex-col gap-8 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:gap-12 sm:px-8 sm:pt-6">
            <header className="flex items-center justify-between gap-4">
              <Logo />
              <DialogTitle className="sr-only">Menu</DialogTitle>
              <DialogClose
                render={
                  <Button
                    variant="outline"
                    className="max-sm:size-11 max-sm:p-0"
                    aria-label="Close menu"
                  />
                }
              >
                <X />
                <span className="max-sm:sr-only">Close</span>
              </DialogClose>
            </header>

            {nav}
          </div>
        </CloseMenuContext>
      </DialogContent>
    </Dialog>
  );
}
