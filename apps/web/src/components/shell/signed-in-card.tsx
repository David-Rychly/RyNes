import { LogOut } from "lucide-react";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Button } from "@repo/ui/components/button";
import { Loading, Skeleton } from "@repo/ui/components/skeleton";

type Props = {
  name: string;
  /** "Admin", "Family" or "Guest". */
  roleLabel: string;
  signOut: () => Promise<void>;
};

/** Who is using the app, with the way out. Sits in the full-page menu. */
export function SignedInCard({ name, roleLabel, signOut }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
      <Avatar className="size-10">
        <AvatarFallback className="bg-primary-soft text-sm text-primary-strong">
          {name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{name}</div>
        <div className="type-small text-muted-foreground">{roleLabel}</div>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="sm">
          <LogOut strokeWidth={1.75} />
          Sign out
        </Button>
      </form>
    </div>
  );
}

export function SignedInCardSkeleton() {
  return (
    <Loading label="Loading your account">
      <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
    </Loading>
  );
}
