import { Suspense } from "react";
import { AppHeader } from "@/components/shell/app-header";
import { ModuleNav } from "@/components/shell/full-page-menu";
import { PageNavLinks } from "@/components/shell/page-nav";
import { UserMenuSkeleton } from "@/components/shell/user-menu";
import { Account } from "@/core/auth/account";
import { MemberModuleNav, MemberPageNav } from "@/core/auth/module-nav";
import { KeepPushCurrent } from "@/core/notifications/keep-push-current";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-16 sm:gap-12 sm:px-8 sm:pt-6">
      {/* The user menu and the page lists read the session, so they stream in on their own and the rest of the
          layout stays static. Until then the menus list everyone's pages. */}
      <AppHeader
        user={
          <Suspense fallback={<UserMenuSkeleton />}>
            <Account />
          </Suspense>
        }
        pageNav={
          <Suspense fallback={<PageNavLinks />}>
            <MemberPageNav />
          </Suspense>
        }
        nav={
          <Suspense fallback={<ModuleNav />}>
            <MemberModuleNav />
          </Suspense>
        }
      />
      <main className="flex flex-col gap-10 sm:gap-12">{children}</main>
      <KeepPushCurrent />
    </div>
  );
}
