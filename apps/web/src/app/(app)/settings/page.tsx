import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { DeviceIp, IpAddressRow, type IpState } from "@/components/settings/ip-address";
import { SchemePicker } from "@/components/shell/scheme-picker";
import { fetchServerIp } from "@/core/health/api";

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

export default function SettingsPage() {
  return (
    <section className="flex max-w-xl flex-col gap-8">
      <h1 className="type-h1">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Color scheme</CardTitle>
          <CardDescription>Only changes the app for you. Everyone picks their own.</CardDescription>
        </CardHeader>
        <SchemePicker />
      </Card>
      <Card>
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
