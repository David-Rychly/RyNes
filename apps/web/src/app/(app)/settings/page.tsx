import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { AccountsCard, AccountsCardSkeleton, type AccountActions } from "@/components/settings/accounts";
import { DeviceIp, IpAddressRow, type IpState } from "@/components/settings/ip-address";
import { DensityPicker } from "@/components/shell/density-picker";
import { SchemePicker } from "@/components/shell/scheme-picker";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { fetchServerIp } from "@/core/health/api";
import { addAccount, removeAccount, setAccountPassword } from "@/core/users/actions";
import { fetchUsers } from "@/core/users/api";

export const metadata = { title: "Settings · Family App" };

const SERVER_LABEL = "Family API server";
const SERVER_HINT = "Where the app fetches fuel prices from.";

// Not cached: asked on every request, since the server's address can change between deploys.
async function ServerIp() {
  let state: IpState;
  try {
    state = { status: "ready", ip: await fetchServerIp() };
  } catch {
    state = { status: "failed" };
  }
  return <IpAddressRow label={SERVER_LABEL} hint={SERVER_HINT} state={state} />;
}

const ACCOUNT_ACTIONS: AccountActions = { add: addAccount, setPassword: setAccountPassword, remove: removeAccount };

// Admins only. Everyone else gets nothing here, not an error.
async function Accounts() {
  const user = await getCurrentUser();
  if (user.role !== "admin") return null;
  const users = await fetchUsers();
  return <AccountsCard users={users} currentUserId={user.id} actions={ACCOUNT_ACTIONS} />;
}

export default function SettingsPage() {
  return (
    <section className="flex max-w-xl flex-col gap-8">
      <h1 className="type-h1">Settings</h1>
      <CardBoundary label="Family accounts" title="Couldn't load the accounts">
        <Suspense fallback={<AccountsCardSkeleton />}>
          <Accounts />
        </Suspense>
      </CardBoundary>
      <Card>
        <CardHeader>
          <CardTitle>Look</CardTitle>
          <CardDescription>Only changes the app on this device. Everyone picks their own.</CardDescription>
        </CardHeader>
        <section className="flex flex-col gap-3" aria-labelledby="scheme-label">
          <h3 id="scheme-label" className="type-label text-muted-foreground">
            Color scheme
          </h3>
          <SchemePicker />
        </section>
        <section className="flex flex-col gap-3" aria-labelledby="density-label">
          <h3 id="density-label" className="type-label text-muted-foreground">
            Spacing
          </h3>
          <DensityPicker />
        </section>
      </Card>
      <Card variant="side">
        <CardHeader>
          <CardTitle>IP addresses</CardTitle>
          <CardDescription>Handy when a service asks which address to allow.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl>
            <DeviceIp />
            <Suspense
              fallback={<IpAddressRow label={SERVER_LABEL} hint={SERVER_HINT} state={{ status: "loading" }} />}
            >
              <ServerIp />
            </Suspense>
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}
