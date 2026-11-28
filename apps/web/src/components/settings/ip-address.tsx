"use client";

import { useEffect, useState } from "react";
import { CircleX } from "lucide-react";
import { z } from "zod";
import { Skeleton } from "@repo/ui/components/skeleton";

/** A public IP address, as api.ipify.org reports it. */
const IpResponse = z.object({ ip: z.string() });

export type IpState = { status: "loading" } | { status: "ready"; ip: string } | { status: "failed" };

/** One labelled IP address, in each state it can be in. */
export function IpAddressRow({ label, hint, state }: { label: string; hint: string; state: IpState }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t py-row first:border-t-0">
      <dt className="flex flex-col gap-0.5">
        <span className="type-label">{label}</span>
        <span className="type-small text-muted-foreground">{hint}</span>
      </dt>
      <dd className="shrink-0">
        {state.status === "loading" ? (
          <div role="status">
            <span className="sr-only">Loading IP address</span>
            <Skeleton className="h-4 w-28" />
          </div>
        ) : state.status === "ready" ? (
          <span className="type-num select-all">{state.ip}</span>
        ) : (
          <span className="type-small inline-flex items-center gap-1.5 text-destructive">
            <CircleX className="size-4 shrink-0" strokeWidth={1.75} />
            Couldn&apos;t load
          </span>
        )}
      </dd>
    </div>
  );
}

/** This device's public IP, asked from api.ipify.org by the browser itself. */
export function DeviceIp() {
  const [state, setState] = useState<IpState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.ipify.org?format=json", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`ipify error ${res.status}`))))
      .then((json) => setState({ status: "ready", ip: IpResponse.parse(json).ip }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "failed" });
      });
    return () => controller.abort();
  }, []);

  return <IpAddressRow label="This device" hint="Your phone or computer, as the internet sees it." state={state} />;
}
