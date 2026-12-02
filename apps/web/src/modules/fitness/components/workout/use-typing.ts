import { useSyncExternalStore } from "react";

// The exercises whose sets are typed rather than picked on the wheel, remembered on this phone. Wheel unless
// turned on: a phone's long press on a text field selects its number instead of holding it.

const KEY = "fitness-typing";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function ids(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

function setTyping(exerciseId: string, on: boolean) {
  const rest = ids(read()).filter((id) => id !== exerciseId);
  try {
    localStorage.setItem(KEY, JSON.stringify(on ? [...rest, exerciseId] : rest));
  } catch {
    // Can't remember it on this browser.
  }
  for (const fn of listeners) fn();
}

/** Whether this exercise's fields take typing, and a way to switch it. */
export function useTyping(exerciseId: string) {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const typing = ids(raw).includes(exerciseId);
  return [typing, (on: boolean) => setTyping(exerciseId, on)] as const;
}
