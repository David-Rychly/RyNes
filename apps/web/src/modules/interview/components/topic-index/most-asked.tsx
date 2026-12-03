import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { topicHref, type PopularQuestion } from "../types";

/** The questions that came up in the most interviews: a good place to start. A side card. */
export function MostAsked({ questions }: { questions: PopularQuestion[] }) {
  if (questions.length === 0) return null;

  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>Asked most often</CardTitle>
        <CardDescription>These came up again and again. Start here.</CardDescription>
      </CardHeader>
      <ol className="flex flex-col">
        {questions.map((q) => (
          <li key={`${q.topicId}-${q.slug}`} className="border-t first:border-t-0">
            <Link href={topicHref(q.topicId, q.slug)} className="flex items-start gap-3 py-row hover:text-primary-strong">
              <span className="type-stat w-6 shrink-0 text-right text-[18px] leading-6 text-muted-foreground">
                {q.timesAsked}×
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold">{q.title}</span>
                <span className="type-small text-muted-foreground">{q.topicTitle}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}
