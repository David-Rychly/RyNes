import { Suspense } from "react";
import { AppHeader } from "@/components/shell/app-header";
import { ModuleNav } from "@/components/shell/full-page-menu";
import { SignedInCardSkeleton } from "@/components/shell/signed-in-card";
import { Account } from "@/core/auth/account";
import { MemberModuleNav } from "@/core/auth/module-nav";
import { KeepPushCurrent } from "@/core/notifications/keep-push-current";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-16 sm:gap-12 sm:px-8 sm:pt-6">
      {/* The account and the module list read the session, so they stream in on their own and the rest of the
          layout stays static. Until then the menu lists everyone's modules. */}
      <AppHeader
        account={
          <Suspense fallback={<SignedInCardSkeleton />}>
            <Account />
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
