import { ChevronRight, Layers } from "lucide-react";
import { Badge } from "@repo/ui/components/badge";
import type { QuestionView } from "../types";
import { AskedAs } from "./asked-as";

const CHEVRON = "size-4 shrink-0 text-subtle transition-transform duration-150 motion-reduce:transition-none";

/** One question: the title opens the answer; the original wordings and "Go deeper" open on their own. */
export function QuestionItem({ question }: { question: QuestionView }) {
  const { slug, title, asked, answer, deeper } = question;

  return (
    <details id={slug} data-question className="group/question scroll-mt-6 border-t first:border-t-0">
      <summary className="flex cursor-pointer list-none items-start gap-3 py-row [&::-webkit-details-marker]:hidden">
        <ChevronRight className={`${CHEVRON} mt-[3px] group-open/question:rotate-90`} strokeWidth={1.75} aria-hidden />
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="type-body-strong">{title}</span>
          {asked.length > 1 ? <Badge className="type-num">Asked {asked.length} ways</Badge> : null}
        </span>
      </summary>

      <div className="flex min-w-0 flex-col gap-4 pb-5 pl-7">
        {answer}
        <AskedAs asked={asked} />
        {deeper ? (
          <details className="group/deeper rounded-md border bg-surface-side">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 font-semibold [&::-webkit-details-marker]:hidden">
              <Layers className="size-4 text-muted-foreground" strokeWidth={1.75} aria-hidden />
              Go deeper
              <ChevronRight className={`${CHEVRON} ml-auto group-open/deeper:rotate-90`} strokeWidth={1.75} aria-hidden />
            </summary>
            <div className="flex min-w-0 flex-col gap-3 border-t px-4 py-4">{deeper}</div>
          </details>
        ) : null}
      </div>
    </details>
  );
}
