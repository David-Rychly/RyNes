import { Suspense } from "react";
import { AppHeader } from "@/components/shell/app-header";
import { SignedInCardSkeleton } from "@/components/shell/signed-in-card";
import { Account } from "@/core/auth/account";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-16 sm:gap-12 sm:px-8 sm:pt-6">
      {/* The account reads the session, so it streams in on its own and the rest of the layout stays static. */}
      <AppHeader
        account={
          <Suspense fallback={<SignedInCardSkeleton />}>
            <Account />
          </Suspense>
        }
      />
      <main className="flex flex-col gap-10 sm:gap-12">{children}</main>
    </div>
  );
}
