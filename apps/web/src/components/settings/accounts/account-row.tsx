import type { User } from "@repo/shared/auth";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Badge } from "@repo/ui/components/badge";
import { RemoveAccount } from "./remove-account";
import { SetPassword } from "./set-password";
import { roleLabel, type AccountActions } from "./types";

/** One person: avatar, name and email, role, and the password and remove buttons. */
export function AccountRow({ user, isYou, actions }: { user: User; isYou: boolean; actions: AccountActions }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t py-row first:border-t-0">
      <Avatar className="size-9">
        <AvatarFallback className="text-sm">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="truncate font-semibold">{user.name}</span>
          {isYou ? <span className="type-small text-muted-foreground">(you)</span> : null}
        </span>
        <span className="type-small truncate text-muted-foreground">{user.email}</span>
      </div>
      <Badge variant="secondary">{roleLabel(user.role)}</Badge>
      <div className="flex gap-1">
        <SetPassword user={user} action={(prev, form) => actions.setPassword(user.id, prev, form)} />
        {isYou ? null : <RemoveAccount user={user} action={() => actions.remove(user.id)} />}
      </div>
    </li>
  );
}
