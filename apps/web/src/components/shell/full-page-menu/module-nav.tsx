"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DialogClose } from "@repo/ui/components/dialog";
import { cn } from "@repo/ui/lib/utils";
import { menuItemsFor } from "@/modules/registry";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * One large row per module, numbered, with the current one highlighted. Choosing one closes the menu.
 * `isAdmin` adds admin-only modules; the server passes it once the session is read (see `core/auth/module-nav`).
 */
export function ModuleNav({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Modules" className="flex min-w-0 flex-[999_1_560px] flex-col border-b">
      {menuItemsFor(isAdmin).map((module, index) => {
        const active = isActive(pathname, module.href);
        const Icon = module.icon;
        return (
          <DialogClose
            key={module.id}
            nativeButton={false}
            render={
              <Link
                href={module.href}
                aria-current={active ? "page" : undefined}
                style={{ "--row": index } as CSSProperties}
                className="menu-row group flex items-center gap-4 border-t py-2.5 sm:gap-5 sm:py-3.5"
              />
            }
          >
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-md bg-surface-1 text-muted-foreground transition-colors group-hover:bg-primary-soft group-hover:text-primary-strong sm:size-13",
                active && "bg-primary-soft text-primary-strong",
              )}
            >
              <Icon className="size-[22px] sm:size-6" strokeWidth={1.75} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-4">
              <span
                className={cn(
                  "type-menu-item text-[28px] leading-8 transition-transform duration-200 group-hover:translate-x-1.5 motion-reduce:group-hover:translate-x-0 sm:flex-1 sm:text-[44px] sm:leading-[48px]",
                  active && "text-primary-strong",
                )}
              >
                {module.name}
              </span>
              <span className="type-small text-muted-foreground sm:text-right">
                {module.summary}
              </span>
            </span>
          </DialogClose>
        );
      })}
    </nav>
  );
}
