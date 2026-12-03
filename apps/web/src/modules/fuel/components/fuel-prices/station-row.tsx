import { Clock } from "lucide-react";
import type { GasStation } from "@repo/shared/fuel";
import { Badge } from "@repo/ui/components/badge";
import { cn } from "@repo/ui/lib/utils";
import { formatDistance, formatPrice, formatUpdated } from "../../lib";

/** One station: name with an Old price or Cheapest badge, address, distance, update time, ID and price. */
export function StationRow({ station: s, old, cheapest }: { station: GasStation; old: boolean; cheapest: boolean }) {
  return (
    <tr className="border-t">
      <td className="py-row pr-4">
        <div className="flex items-center gap-2">
          <span className="type-body-strong">{s.name}</span>
          {old ? (
            <Badge variant="secondary">
              <Clock />
              Old price
            </Badge>
          ) : cheapest ? (
            <Badge variant="primary">Cheapest</Badge>
          ) : null}
        </div>
        <div className="type-small text-muted-foreground">
          {s.street}, {s.city}
          {s.distance !== null ? <span className="sm:hidden">, {formatDistance(s.distance)}</span> : null}
        </div>
      </td>
      <td className="hidden py-row pr-4 whitespace-nowrap text-muted-foreground type-num sm:table-cell">
        {formatDistance(s.distance) ?? "—"}
      </td>
      <td className="hidden py-row pr-4 whitespace-nowrap text-muted-foreground type-num md:table-cell">
        {formatUpdated(s.updatedAt)}
      </td>
      <td className="hidden py-row pr-4 text-muted-foreground type-num lg:table-cell">{s.stationId}</td>
      <td className={cn("py-row text-right whitespace-nowrap type-num", old && "text-subtle")}>{formatPrice(s.price)}</td>
    </tr>
  );
}
