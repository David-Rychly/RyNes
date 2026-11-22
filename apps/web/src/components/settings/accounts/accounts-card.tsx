"use client";

import { UsersRound } from "lucide-react";
import type { User } from "@repo/shared/auth";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { AccountRow } from "./account-row";
import { AddAccount } from "./add-account";
import type { AccountActions } from "./types";

/** The admin's list of everyone who can sign in, with adding people and setting passwords. */
export function AccountsCard({
  users,
  currentUserId,
  actions,
}: {
  users: User[];
  currentUserId: string;
  actions: AccountActions;
}) {
  const onlyYou = users.length <= 1;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Family accounts</CardTitle>
        <CardDescription>Who can sign in. You pick their password and tell them.</CardDescription>
        {onlyYou ? null : (
          <CardAction>
            <AddAccount action={actions.add} />
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <ul>
          {users.map((user) => (
            <AccountRow key={user.id} user={user} isYou={user.id === currentUserId} actions={actions} />
          ))}
        </ul>
        {onlyYou ? (
          <EmptyState
            className="border-t pt-4"
            icon={<UsersRound />}
            title="Only you so far"
            description="Add the family, or a guest who just needs to look around."
            action={<AddAccount action={actions.add} />}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
