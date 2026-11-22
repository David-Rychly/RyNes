import { formatPrice, type PriceHistory } from "../../lib";

type Day = PriceHistory["days"][number];
type Station = PriceHistory["stations"][number];

/** One day: its label, then each station's price, the cheapest in bold. */
export function DayRow({ day, stations }: { day: Day; stations: Station[] }) {
  const cheapest = Math.min(...Object.values(day.prices));
  return (
    <tr className="border-t">
      <th scope="row" className="py-2.5 pr-4 text-left font-normal whitespace-nowrap text-muted-foreground">
        {day.label}
      </th>
      {stations.map((s) => {
        const price = day.prices[s.id];
        return (
          <td key={s.id} className="py-2.5 pl-4 text-right whitespace-nowrap type-num">
            {price === undefined ? (
              <span className="text-subtle" aria-label="No price">
                —
              </span>
            ) : price === cheapest ? (
              <span className="font-semibold">{formatPrice(price)}</span>
            ) : (
              <span className="text-muted-foreground">{formatPrice(price)}</span>
            )}
          </td>
        );
      })}
    </tr>
  );
}
