import { useState } from "react";
import {
  NOTIFICATION_KINDS,
  type NotificationKind,
  type NotificationSettings,
} from "@repo/shared/notifications";
import { Switch } from "@repo/ui/components/switch";
import { ErrorLine } from "@/components/form/field";
import type { NotificationActions } from "./types";

/** Every notification the app can send, by the part of the app that sends it, each with its own switch. */
export function KindList({
  kinds,
  setKind,
}: {
  kinds: NotificationSettings["kinds"];
  setKind: NotificationActions["setKind"];
}) {
  // Switches move at once; a failed save puts the switch back.
  const [shown, setShown] = useState(() => new Map(kinds.map((k) => [k.kind, k.enabled])));
  const [error, setError] = useState<string | null>(null);
  const groups = Map.groupBy(kinds, (k) => NOTIFICATION_KINDS[k.kind].group);

  const toggle = async (kind: NotificationKind, enabled: boolean) => {
    setError(null);
    setShown((m) => new Map(m).set(kind, enabled));
    const result = await setKind(kind, enabled);
    if (result.ok) return;
    setShown((m) => new Map(m).set(kind, !enabled));
    setError(result.error);
  };

  return (
    <div className="flex flex-col gap-4">
      {[...groups].map(([group, items]) => (
        <section key={group} aria-label={group} className="flex flex-col">
          <h4 className="type-label text-muted-foreground">{group}</h4>
          {items.map(({ kind }) => {
            const { label, description } = NOTIFICATION_KINDS[kind];
            const id = `notify-${kind}`;
            return (
              <div key={kind} className="flex items-center gap-3 border-t py-row first:border-t-0">
                <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer flex-col">
                  <span className="font-semibold">{label}</span>
                  <span className="type-small text-muted-foreground">{description}</span>
                </label>
                <Switch
                  id={id}
                  checked={shown.get(kind) ?? true}
                  onCheckedChange={(on) => void toggle(kind, on)}
                />
              </div>
            );
          })}
        </section>
      ))}
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </div>
  );
}
