import type { ReactNode } from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check } from "lucide-react";

/** An option with a checkbox in front of it, ticked while it's picked. */
export function MultiSelectItem({
  value,
  count,
  children,
}: {
  value: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <SelectPrimitive.Item
      value={value}
      className="group/item flex min-h-7 w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none focus:bg-accent focus:text-accent-foreground"
    >
      <span className="flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input bg-input/30 group-data-selected/item:border-primary group-data-selected/item:bg-primary group-data-selected/item:text-primary-foreground">
        <SelectPrimitive.ItemIndicator>
          <Check strokeWidth={2.5} className="size-3" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText className="flex-1 whitespace-nowrap">{children}</SelectPrimitive.ItemText>
      {count === undefined ? null : <span className="type-num text-muted-foreground">{count}</span>}
    </SelectPrimitive.Item>
  );
}
