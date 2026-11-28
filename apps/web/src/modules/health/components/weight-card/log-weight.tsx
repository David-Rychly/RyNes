"use client";

import { useState, useTransition } from "react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { ErrorLine, Field } from "@/components/form/field";
import { parseDecimal, type ActionResult } from "../../lib";

/** Adds today's weigh-in, or one for an earlier day. */
export function LogWeight({
  today,
  onSave,
}: {
  today: string;
  onSave: (day: string, kg: number) => Promise<ActionResult>;
}) {
  const [kg, setKg] = useState("");
  const [day, setDay] = useState(today);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await onSave(day, parseDecimal(kg));
          if (result.status === "failed") return setError(result.error);
          setKg("");
          setError(null);
        });
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-32">
          <Field id="weight-kg" label="Weight (kg)">
            <Input
              id="weight-kg"
              inputMode="decimal"
              autoComplete="off"
              value={kg}
              onChange={(e) => setKg(e.target.value)}
              className="type-num text-[15px]"
            />
          </Field>
        </div>
        <div className="w-40">
          <Field id="weight-day" label="Day">
            <Input
              id="weight-day"
              type="date"
              max={today}
              value={day}
              onChange={(e) => setDay(e.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" variant="secondary" disabled={pending || kg.trim() === ""}>
          {pending ? "Saving…" : "Save weigh-in"}
        </Button>
      </div>
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </form>
  );
}
