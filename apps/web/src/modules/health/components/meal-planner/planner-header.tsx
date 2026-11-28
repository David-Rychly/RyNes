import { WandSparkles } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { TabsList, TabsTrigger } from "@repo/ui/components/tabs";

/** Which week is shown, and filling its empty meals. */
export function PlannerHeader({ filling, onFill }: { filling: boolean; onFill?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <TabsList aria-label="Week">
        <TabsTrigger value="0" className="px-4">
          This week
        </TabsTrigger>
        <TabsTrigger value="1" className="px-4">
          Next week
        </TabsTrigger>
      </TabsList>
      {onFill ? (
        <Button onClick={onFill} disabled={filling}>
          <WandSparkles strokeWidth={1.75} />
          {filling ? "Filling…" : "Fill empty meals"}
        </Button>
      ) : null}
    </div>
  );
}
