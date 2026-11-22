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
      <PillGroup id="pick-mode" label="How">
        {(["smart", "random"] as const).map((m) => (
          <TogglePill key={m} pressed={mode === m} onClick={() => onModeChange(m)}>
            {m === "smart" ? "Smart" : "Random"}
          </TogglePill>
        ))}
      </PillGroup>
      <PillGroup id="pick-who" label="Who">
        {[{ id: "anyone", name: "Anyone" }, ...people].map((p) => (
          <TogglePill key={p.id} pressed={filters.who === p.id} onClick={() => onChange({ who: p.id })}>
            {p.name}
          </TogglePill>
        ))}
      </PillGroup>
      <PillGroup id="pick-time" label="Time I have">
        {TIME_OPTIONS.map((o) => (
          <TogglePill
            key={o.minutes}
            pressed={filters.maxMinutes === o.minutes}
            onClick={() => onChange({ maxMinutes: o.minutes })}
          >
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
