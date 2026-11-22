import { Fuel } from "lucide-react";
import type { GasStation } from "@repo/shared/fuel";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { lastUpdate, splitCurrent } from "../../lib";
import { UpdatedNote } from "../updated-note";
import { StationRow } from "./station-row";

const TITLE = "Latest prices";

/** Latest price at each station near home, cheapest first. */
export function FuelPrices({ stations, now }: { stations: GasStation[]; now: Date }) {
  if (stations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{TITLE}</CardTitle>
        </CardHeader>
        <EmptyState
          icon={<Fuel />}
          title="No prices yet"
          description="They show up here after the next morning update."
        />
      </Card>
    );
  }

  // Stations that dropped out of the morning update go last, and can't be "Cheapest" with an old price.
  const { current, outdated } = splitCurrent(stations);
  const sorted = [...current, ...outdated];
  const cheapest = current[0]?.price;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{TITLE}</CardTitle>
        <CardDescription>
          <UpdatedNote updatedAt={lastUpdate(stations)} now={now} />
        </CardDescription>
      </CardHeader>
      <div className="-mx-card overflow-x-auto px-card">
        <table className="w-full text-left">
          <thead className="type-label text-muted-foreground">
            <tr>
              <th scope="col" className="pb-2 font-medium">
                Station
              </th>
              <th scope="col" className="hidden pb-2 font-medium sm:table-cell">
                Distance
              </th>
              <th scope="col" className="hidden pb-2 font-medium md:table-cell">
                Updated
              </th>
              <th scope="col" className="hidden pb-2 font-medium lg:table-cell">
                Station ID
              </th>
              <th scope="col" className="pb-2 text-right font-medium">
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((s) => {
              const old = outdated.includes(s);
              return <StationRow key={s.id} station={s} old={old} cheapest={!old && s.price === cheapest} />;
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
