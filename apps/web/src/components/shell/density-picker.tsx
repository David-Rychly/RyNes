"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@repo/ui/lib/utils";
import { DEFAULT_DENSITY, DENSITIES, DENSITY_COOKIE, isDensityId, type DensityId } from "@repo/ui/schemes";

// Spacing is data-density on <html>: none for Auto (theme.css switches on screen width), or "roomy" / "compact".

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-density"] });
  return () => observer.disconnect();
}

function getDensity(): DensityId {
  const value = document.documentElement.dataset.density;
  return isDensityId(value) ? value : DEFAULT_DENSITY;
}

function setDensity(id: DensityId) {
  const root = document.documentElement;
  if (id === DEFAULT_DENSITY) {
    delete root.dataset.density;
    document.cookie = `${DENSITY_COOKIE}=; path=/; max-age=0; samesite=lax`;
  } else {
    root.dataset.density = id;
    document.cookie = `${DENSITY_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
  }
}

const HINT: Record<DensityId, string> = {
  auto: "Compact on a phone, roomy on a bigger screen.",
  roomy: "More space around cards and rows.",
  compact: "More fits on the screen.",
};

/** Auto, Roomy or Compact, saved on this device. */
export function DensityPicker({ className }: { className?: string }) {
  const current = useSyncExternalStore(subscribe, getDensity, () => DEFAULT_DENSITY);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div role="group" aria-label="Spacing" className="grid grid-cols-3 gap-1 rounded-md border border-input bg-secondary p-1">
        {DENSITIES.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={current === d.id}
            onClick={() => setDensity(d.id)}
            className={cn(
              "h-9 cursor-pointer rounded-sm font-semibold transition-colors",
              current === d.id ? "bg-surface-3 text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {d.name}
          </button>
        ))}
      </div>
      <p className="type-small text-muted-foreground">{HINT[current]}</p>
    </div>
  );
}
