import { cn } from "@repo/ui/lib/utils";
import { AREAS } from "../../constants";

const chip =
  "h-9 cursor-pointer rounded-sm px-3 type-small font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Chips that narrow the list to one area of the body. Pressing the chosen one again shows all. */
export function AreaFilter({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const options = [{ id: null, label: "All" }, ...AREAS];
  return (
    <div role="group" aria-label="Body part" className="flex flex-wrap gap-2">
      {options.map((area) => {
        const pressed = value === area.id;
        return (
          <button
            key={area.id ?? "all"}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(pressed ? null : area.id)}
            className={cn(
              chip,
              pressed
                ? "bg-primary-soft text-primary-strong"
                : "bg-secondary text-muted-foreground hover:text-foreground",
            )}
          >
            {area.label}
          </button>
        );
      })}
    </div>
  );
}
