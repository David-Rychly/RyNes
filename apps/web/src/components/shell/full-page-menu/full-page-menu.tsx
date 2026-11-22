"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Menu, Settings, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@repo/ui/components/button";
import { Logo } from "../logo";
import { SchemePicker } from "../scheme-picker";
import { ModuleNav } from "./module-nav";

/** `account`: who is signed in (a server-rendered `SignedInCard`, streamed in behind its own Suspense). */
export function FullPageMenu({ account }: { account: ReactNode }) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>
        <Button variant="outline" className="has-[>svg]:pl-3.5 max-sm:size-11 max-sm:p-0" aria-label="Open menu">
          <Menu />
          <span className="max-sm:sr-only">Menu</span>
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 overflow-y-auto bg-background text-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-200"
        >
          <div className="mx-auto flex min-h-full max-w-7xl flex-col gap-8 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:gap-12 sm:px-8 sm:pt-6">
            <header className="flex items-center justify-between gap-4">
              <Logo />
              <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
              <DialogPrimitive.Close asChild>
                <Button variant="outline" className="has-[>svg]:pl-3.5 max-sm:size-11 max-sm:p-0" aria-label="Close menu">
                  <X />
                  <span className="max-sm:sr-only">Close</span>
                </Button>
              </DialogPrimitive.Close>
            </header>

            <div className="flex flex-wrap items-start gap-12 lg:gap-16">
              <ModuleNav />

              <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-10 sm:pt-2">
                <section className="flex flex-col gap-4">
                  <h2 className="type-label text-subtle">Color scheme</h2>
                  <SchemePicker />
                  <p className="type-small text-muted-foreground">
                    Only changes the app for you. Everyone picks their own.
                  </p>
                </section>

                <section className="flex flex-col gap-3">
                  <h2 className="type-label text-subtle">Signed in</h2>
                  {account}
                </section>

                <DialogPrimitive.Close asChild>
                  <Link
                    href="/settings"
                    className="flex items-center gap-3 rounded-md p-3 font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    <Settings className="size-5" strokeWidth={1.75} />
                    Settings
                  </Link>
                </DialogPrimitive.Close>
              </aside>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
