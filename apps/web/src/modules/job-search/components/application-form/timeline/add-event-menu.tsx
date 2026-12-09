import { Plus } from "lucide-react";
import type { JobEvent } from "@repo/shared/job-search";
import { Button } from "@repo/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { STEP_PRESETS } from "../../../constants";

/** Add an event dated today: one of the usual ones, or a blank one. */
export function AddEventMenu({ today, onAdd }: { today: string; onAdd: (event: JobEvent) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button type="button" />}>
        <Plus strokeWidth={1.75} />
        Add event
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {STEP_PRESETS.map((p) => (
          <DropdownMenuItem
            key={p.label}
            onClick={() => onAdd({ day: today, description: p.description, detail: "", outcome: p.outcome })}
          >
            {p.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onAdd({ day: today, description: "", detail: "", outcome: "waiting" })}>
          Something else
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
