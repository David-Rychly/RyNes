import { Check } from "lucide-react";
import { DOCTOR_NOTE, FAST_RULES, HABITS, WEEKDAYS } from "../../constants";

/** The habits that go with the numbers, and the rules for the fast day when there is one. */
export function PlanHabits({ fastDay }: { fastDay: number | null }) {
  return (
    <>
      {fastDay !== null ? (
        <section className="flex flex-col gap-1">
          <h3 className="type-label text-muted-foreground">Fast day, {WEEKDAYS[fastDay]}</h3>
          <p className="type-small">{FAST_RULES}</p>
        </section>
      ) : null}
      <section className="flex flex-col gap-2">
        <h3 className="type-label text-muted-foreground">Habits</h3>
        <ul className="flex flex-col gap-2">
          {HABITS.map((habit) => (
            <li key={habit} className="type-small flex items-start gap-2">
              <Check
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                strokeWidth={1.75}
              />
              {habit}
            </li>
          ))}
        </ul>
      </section>
      <p className="type-small text-muted-foreground">
        General guidance, not medical advice. {DOCTOR_NOTE}
      </p>
    </>
  );
}
