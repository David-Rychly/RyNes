"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@repo/ui/components/button";
import { cn } from "@repo/ui/lib/utils";
import { menuItemsFor } from "@/modules/registry";
import { isActive } from "./is-active";

/**
 * The pages, right in the header on large screens; smaller ones use the full-page menu instead.
 * `isAdmin` adds admin-only modules; the server passes it once the session is read (see `core/auth/module-nav`).
 */
export function PageNav({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Pages" className="hidden min-w-0 items-center gap-1 lg:flex">
      {menuItemsFor(isAdmin).map((page) => {
        const active = isActive(pathname, page.href);
        return (
          <Link
            key={page.id}
            href={page.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "text-muted-foreground",
              active && "bg-primary-soft text-primary-strong hover:bg-primary-soft hover:text-primary-strong",
            )}
          >
            {page.name}
          </Link>
        );
      })}
    </nav>
  );
}
