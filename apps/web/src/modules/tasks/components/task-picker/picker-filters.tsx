import type { TaskPerson } from "@repo/shared/tasks";
import { Label } from "@repo/ui/components/label";
import type { PickFilters, PickMode } from "../../lib";
import { PillGroup, TogglePill } from "../toggle-pill";
import { TypeSelect } from "../type-select";

const TIME_OPTIONS = [
  { minutes: 0, label: "Any" },
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 60, label: "1 h" },
];

/** How to pick (Smart or Random), then who, how much time and which type. */
export function PickerFilters({
  mode,
  onModeChange,
  filters,
  onChange,
  people,
}: {
  mode: PickMode;
  onModeChange: (mode: PickMode) => void;
  filters: PickFilters;
  onChange: (patch: Partial<PickFilters>) => void;
  people: TaskPerson[];
}) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-4">
      <PillGroup id="pick-mode" label="How" value={mode} onChange={onModeChange}>
        {(["smart", "random"] as const).map((m) => (
          <TogglePill key={m} value={m}>
            {m === "smart" ? "Smart" : "Random"}
          </TogglePill>
        ))}
      </PillGroup>
      <PillGroup
        id="pick-who"
        label="Who"
        value={filters.who}
        onChange={(who) => onChange({ who })}
      >
        {[{ id: "anyone", name: "Anyone" }, ...people].map((p) => (
          <TogglePill key={p.id} value={p.id}>
            {p.name}
          </TogglePill>
        ))}
      </PillGroup>
      <PillGroup
        id="pick-time"
        label="Time I have"
        value={String(filters.maxMinutes)}
        onChange={(minutes) => onChange({ maxMinutes: Number(minutes) })}
      >
        {TIME_OPTIONS.map((o) => (
          <TogglePill key={o.minutes} value={String(o.minutes)}>
            {o.label}
          </TogglePill>
        ))}
      </PillGroup>
      <div className="flex flex-col gap-2">
        <Label htmlFor="pick-type" className="type-small font-normal text-muted-foreground">
          Type
        </Label>
        <TypeSelect id="pick-type" value={filters.type} onChange={(type) => onChange({ type })} />
      </div>
    </div>
  );
}
