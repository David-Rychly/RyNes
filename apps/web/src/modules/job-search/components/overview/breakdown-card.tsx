import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import type { Breakdown } from "../../lib";

/** A short list of groups with their reply rate: by source, by CV version. */
export function BreakdownCard({ title, rows, empty }: { title: string; rows: Breakdown[]; empty?: string }) {
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      {rows.length === 0 ? (
        <p className="type-small text-muted-foreground">{empty}</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li key={row.label} className="flex flex-col gap-0.5 border-t py-2.5 first:border-t-0">
              <span>{row.label}</span>
              <span className="type-small type-num text-muted-foreground">{row.line}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
