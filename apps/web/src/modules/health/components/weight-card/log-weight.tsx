"use client";

import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { ErrorLine, Field } from "@/components/form/field";
import { weighInSchema, type ActionResult } from "../../lib";

const invalid = (id: string, error?: { message?: string }) => ({
  "aria-invalid": !!error || undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

/** Adds today's weigh-in, or one for an earlier day. */
export function LogWeight({
  today,
  onSave,
}: {
  today: string;
  onSave: (day: string, kg: number) => Promise<ActionResult>;
}) {
  const { register, control, handleSubmit, setError, resetField, formState } = useForm({
    resolver: zodResolver(weighInSchema(today)),
    defaultValues: { kg: "", day: today },
  });
  const { errors } = formState;
  const kg = useWatch({ control, name: "kg" });
  const [pending, startTransition] = useTransition();

  const onSubmit = handleSubmit(({ kg, day }) =>
    startTransition(async () => {
      const result = await onSave(day, kg);
      if (result.status === "failed") setError("root", { message: result.error });
      else resetField("kg");
    }),
  );

  return (
    <form noValidate className="flex flex-col gap-3" onSubmit={onSubmit}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="w-32">
          <Field id="weight-kg" label="Weight (kg)" error={errors.kg?.message}>
            <Input
              id="weight-kg"
              inputMode="decimal"
              autoComplete="off"
              className="type-num text-[15px]"
              {...invalid("weight-kg", errors.kg)}
              {...register("kg")}
            />
          </Field>
        </div>
        <div className="w-40">
          <Field id="weight-day" label="Day" error={errors.day?.message}>
            <Input id="weight-day" type="date" max={today} {...invalid("weight-day", errors.day)} {...register("day")} />
          </Field>
        </div>
        <Button
          type="submit"
          variant="secondary"
          disabled={pending || kg.trim() === ""}
          className="mt-[1.25rem]"
        >
          {pending ? "Saving…" : "Save weigh-in"}
        </Button>
      </div>
      {!pending && errors.root ? <ErrorLine>{errors.root.message}</ErrorLine> : null}
    </form>
  );
}
