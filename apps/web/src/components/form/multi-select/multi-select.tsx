"use client";

import { Select, SelectContent, SelectTrigger, SelectValue } from "@repo/ui/components/select";
import { MultiSelectItem } from "./multi-select-item";
import { SelectedChips } from "./selected-chips";

export type MultiSelectOption<V extends string> = {
  value: V;
  label: string;
  /** Shown on the right of the option, e.g. how many items it matches. */
  count?: number;
};

/**
 * A select that picks several options, each with a checkbox. Closed, it shows the
 * picked labels as chips on one line ("+N" for the ones that don't fit), or the
 * placeholder while nothing is picked. For react-hook-form, wrap it in a `Controller`.
 */
export function MultiSelect<V extends string>({
  id,
  options,
  value,
  onValueChange,
  placeholder,
  className,
}: {
  id?: string;
  options: MultiSelectOption<V>[];
  value: V[];
  onValueChange: (value: V[]) => void;
  /** What an empty pick means, e.g. "Any". */
  placeholder: string;
  className?: string;
}) {
  const picked = options.filter((o) => value.includes(o.value));
  return (
    <Select<string, true>
      multiple
      value={value}
      onValueChange={(next) => onValueChange(options.filter((o) => next.includes(o.value)).map((o) => o.value))}
    >
      <SelectTrigger id={id} className={className ?? "w-full"}>
        <SelectValue className="min-w-0">
          <SelectedChips chips={picked} placeholder={placeholder} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((o) => (
          <MultiSelectItem key={o.value} value={o.value} count={o.count}>
            {o.label}
          </MultiSelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
