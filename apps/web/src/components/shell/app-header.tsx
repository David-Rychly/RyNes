import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { familyInitials } from "@/core/mock-member";
import { FullPageMenu } from "./full-page-menu";
import { Logo } from "./logo";

/** `account` and `nav`: the signed-in card and the module list shown in the menu, see `FullPageMenu`. */
export function AppHeader({ account, nav }: { account: ReactNode; nav?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <Logo />
      <div className="flex items-center gap-4">
        <div className="hidden -space-x-2 sm:flex" aria-label="Family members">
          {familyInitials.map((initial) => (
            <Avatar key={initial} className="border-2 border-background">
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
          ))}
        </div>
        <FullPageMenu account={account} nav={nav} />
      </div>
    </header>
  );
}
