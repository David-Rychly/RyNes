"use client";

import { useTransition } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Button } from "@repo/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";

type Props = {
  name: string;
  /** "Admin", "Family" or "Guest". */
  roleLabel: string;
  signOut: () => Promise<void>;
};

/** Who is signed in, shown as "David (admin)"; opens to Settings and Sign out. */
export function UserMenu({ name, roleLabel, signOut }: Props) {
  const [signingOut, startSignOut] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" className="min-w-0 gap-2 px-1.5" />}>
        <Avatar className="size-6">
          <AvatarFallback className="bg-primary-soft text-[11px] text-primary-strong">
            {name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="truncate">
          {name} <span className="text-muted-foreground">({roleLabel.toLowerCase()})</span>
        </span>
        <ChevronDown strokeWidth={1.75} className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem render={<Link href="/settings" />}>
          <Settings strokeWidth={1.75} />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={signingOut}
          closeOnClick={false}
          onClick={() => startSignOut(signOut)}
        >
          <LogOut strokeWidth={1.75} />
          {signingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
