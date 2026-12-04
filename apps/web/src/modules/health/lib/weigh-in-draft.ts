import { z } from "zod";
import { DayKey } from "@repo/shared/days";
import { WeightInput } from "@repo/shared/health";
import { parseDecimal } from "./format";

/** The weigh-in form: the weight as typed ("91,5"), on today or an earlier day. */
export const weighInSchema = (today: string) =>
  z.object({
    kg: z.string().transform(parseDecimal).pipe(WeightInput.shape.kg),
    day: DayKey.refine((day) => day <= today, "Pick today or an earlier day."),
  });
