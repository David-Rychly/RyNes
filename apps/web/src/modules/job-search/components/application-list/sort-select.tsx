import { Label } from "@repo/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/select";
import { SORT_OPTIONS } from "../../constants";
import type { SortKey } from "../../lib";

/** "Sort by" with its select on one line, above the table. */
export function SortSelect({ value, onChange }: { value: SortKey; onChange: (sort: SortKey) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="job-search-sort" className="text-muted-foreground">
        Sort by
      </Label>
      <Select items={SORT_OPTIONS} value={value} onValueChange={(v) => v && onChange(v as SortKey)}>
        <SelectTrigger id="job-search-sort" className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
