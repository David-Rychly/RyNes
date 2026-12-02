import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PushPayload, ScheduleNotification } from "@repo/shared/notifications";
import type { NotificationsRepository, Scheduled, StoredSubscription } from "./repository";
import { createNotificationsService } from "./service";

const NOW = Date.parse("2026-12-01T17:00:00Z");
const rest = (seconds: number): ScheduleNotification => ({
  kind: "fitness.restOver",
  tag: "fitness-rest",
  at: new Date(NOW + seconds * 1000).toISOString(),
  title: "Rest's over",
  body: "Next: chest press, set 2",
  url: "/fitness/workout",
});

/** A repository in memory, a push that records what it sent, and waits that run when told to. */
function setup({ gone = [] as string[] } = {}) {
  const devices = new Map<string, { userId: string; sub: StoredSubscription }>();
  const kinds = new Map<string, boolean>();
  const pending = new Map<string, Scheduled>();
  const sent: { to: string; payload: PushPayload }[] = [];
  const waits: { ms: number; run: () => Promise<void> }[] = [];
  const repo: NotificationsRepository = {
    async subscribe(userId, { endpoint, keys }) {
      devices.set(endpoint, { userId, sub: { endpoint, keys } });
    },
    async unsubscribe(userId, endpoint) {
      if (devices.get(endpoint)?.userId === userId) devices.delete(endpoint);
    },
    async forget(endpoint) {
      devices.delete(endpoint);
    },
    async subscriptions(userId) {
      return [...devices.values()].filter((d) => d.userId === userId).map((d) => d.sub);
    },
    async settings(userId) {
      const own = [...kinds].filter(([k]) => k.startsWith(`${userId}:`));
      return Object.fromEntries(own.map(([k, v]) => [k.split(":")[1], v]));
    },
    async setEnabled(userId, kind, enabled) {
      kinds.set(`${userId}:${kind}`, enabled);
    },
    async schedule(userId, { at, ...input }) {
      const row = { ...input, userId, sendAt: new Date(at), ticket: crypto.randomUUID() };
      pending.set(`${userId}:${input.tag}`, row);
      return row;
    },
    async cancel(userId, tag) {
      pending.delete(`${userId}:${tag}`);
    },
    async claim(userId, tag, ticket) {
      const row = pending.get(`${userId}:${tag}`);
      if (row?.ticket !== ticket) return undefined;
      pending.delete(`${userId}:${tag}`);
      return row;
    },
  };
  const service = createNotificationsService(
    repo,
    async (to, payload) => {
      if (gone.includes(to.endpoint)) return "gone";
      sent.push({ to: to.endpoint, payload });
      return "sent";
    },
    (ms, run) => waits.push({ ms, run }),
    () => "public-key",
  );
  const device = (userId: string, endpoint: string) =>
    service.subscribe(userId, {
      endpoint,
      keys: { p256dh: "p", auth: "a" },
      device: "Phone",
    });
  const runWaits = () => Promise.all(waits.map((w) => w.run()));
  return { service, sent, waits, devices, device, runWaits };
}

describe("notifications", () => {
  it("lists every kind, on until turned off", async () => {
    const { service, device } = setup();
    await device("david", "https://push.example/1");
    await service.setEnabled("david", "fitness.restOver", false);
    assert.deepEqual(await service.settings("david"), {
      publicKey: "public-key",
      devices: 1,
      kinds: [{ kind: "fitness.restOver", enabled: false }],
    });
    assert.equal((await service.settings("jana")).kinds[0]!.enabled, true);
  });

  it("sends a scheduled one to all the person's devices when its time comes", async () => {
    const { service, sent, waits, device, runWaits } = setup();
    await device("david", "https://push.example/phone");
    await device("david", "https://push.example/laptop");
    await device("jana", "https://push.example/jana");
    assert.deepEqual(await service.schedule("david", rest(90), NOW), { scheduled: true });
    assert.equal(waits[0]!.ms, 90_000);
    assert.equal(sent.length, 0);
    await runWaits();
    assert.deepEqual(sent.map((s) => s.to).sort(), [
      "https://push.example/laptop",
      "https://push.example/phone",
    ]);
    assert.equal(sent[0]!.payload.tag, "fitness-rest");
  });

  it("sends only the newest of the same tag, and nothing once cancelled", async () => {
    const { service, sent, device, runWaits } = setup();
    await device("david", "https://push.example/phone");
    await service.schedule("david", rest(90), NOW);
    await service.schedule("david", { ...rest(105), body: "Later" }, NOW);
    await runWaits();
    assert.deepEqual(
      sent.map((s) => s.payload.body),
      ["Later"],
    );

    await service.schedule("david", rest(60), NOW);
    await service.cancel("david", "fitness-rest");
    await runWaits();
    assert.equal(sent.length, 1);
  });

  it("keeps nothing when the kind is off, there's no device, or it's too far off", async () => {
    const { service, waits, device } = setup();
    assert.deepEqual(await service.schedule("david", rest(60), NOW), { scheduled: false });
    await device("david", "https://push.example/phone");
    assert.deepEqual(await service.schedule("david", rest(3600), NOW), { scheduled: false });
    await service.setEnabled("david", "fitness.restOver", false);
    assert.deepEqual(await service.schedule("david", rest(60), NOW), { scheduled: false });
    assert.equal(waits.length, 0);
  });

  it("forgets devices the push service says are gone", async () => {
    const { service, devices, device } = setup({ gone: ["https://push.example/old"] });
    await device("david", "https://push.example/old");
    await device("david", "https://push.example/new");
    assert.equal(await service.test("david"), 1);
    assert.deepEqual([...devices.keys()], ["https://push.example/new"]);
  });

  it("lets a person remove only their own device", async () => {
    const { service, devices, device } = setup();
    await device("jana", "https://push.example/jana");
    await service.unsubscribe("david", "https://push.example/jana");
    assert.equal(devices.size, 1);
  });
});
