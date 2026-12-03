"use client";

import { useSyncExternalStore } from "react";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { cn } from "@repo/ui/lib/utils";
import {
  DEFAULT_DENSITY,
  DENSITIES,
  DENSITY_COOKIE,
  isDensityId,
  type DensityId,
} from "@repo/ui/schemes";

// Spacing is data-density on <html>: none for Auto (theme.css switches on screen width), or "roomy" / "compact".

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-density"],
  });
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
      <ToggleGroup
        aria-label="Spacing"
        variant="outline"
        spacing={0}
        value={[current]}
        onValueChange={(next) => isDensityId(next[0]) && setDensity(next[0])}
        className="w-full"
      >
        {DENSITIES.map((d) => (
          <ToggleGroupItem
            key={d.id}
            value={d.id}
            className="flex-1 text-muted-foreground aria-pressed:text-foreground"
          >
            {d.name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="type-small text-muted-foreground">{HINT[current]}</p>
    </div>
  );
}
