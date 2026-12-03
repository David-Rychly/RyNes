"use client";

import { useState, type ReactNode } from "react";
import { Menu, Settings, X } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
import { Logo } from "../logo";
import { CloseMenuContext, MenuLink } from "./menu-link";
import { ModuleNav } from "./module-nav";

/**
 * `account`: who is signed in (a server-rendered `SignedInCard`, streamed in behind its own Suspense).
 * `nav`: the module list; by default everyone's, without admin-only modules.
 */
export function FullPageMenu({
  account,
  nav = <ModuleNav />,
}: {
  account: ReactNode;
  nav?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" className="max-sm:size-11 max-sm:p-0" aria-label="Open menu" />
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

            <div className="flex flex-wrap items-start gap-12 lg:gap-16">
              {nav}

              <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-10 sm:pt-2">
                <section className="flex flex-col gap-3">
                  <h2 className="type-label text-muted-foreground">Signed in</h2>
                  {account}
                </section>

                <MenuLink
                  href="/settings"
                  className="flex items-center gap-3 rounded-md p-3 font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Settings className="size-5" strokeWidth={1.75} />
                  Settings
                </MenuLink>
              </aside>
            </div>
          </div>
        </CloseMenuContext>
      </DialogContent>
    </Dialog>
  );
}
