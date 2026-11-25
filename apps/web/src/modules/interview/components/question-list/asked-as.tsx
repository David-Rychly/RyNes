import { ChevronRight, Quote } from "lucide-react";
import { splitInlineCode } from "../../lib";

function Wording({ text }: { text: string }) {
  return splitInlineCode(text).map((part, i) =>
    part.code ? (
      <code key={i} className="rounded-sm bg-surface-3 px-1 py-px font-mono text-[0.88em]">
        {part.text}
      </code>
    ) : (
      <span key={i}>{part.text}</span>
    ),
  );
}

/** The wordings from real interviews this answer covers, folded away until asked for. */
export function AskedAs({ asked }: { asked: string[] }) {
  if (asked.length === 0) return null;
  const label = asked.length === 1 ? "How it was asked" : `All ${asked.length} ways it was asked`;

  return (
    <details className="group/asked">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 type-small text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
        <Quote className="size-3.5" strokeWidth={1.75} aria-hidden />
        {label}
        <ChevronRight
          className="size-3.5 transition-transform duration-150 group-open/asked:rotate-90 motion-reduce:transition-none"
          strokeWidth={1.75}
          aria-hidden
        />
      </summary>
      <ul className="mt-2 flex flex-col gap-1.5 border-l-2 pl-3 type-small text-muted-foreground">
        {asked.map((text) => (
          <li key={text}>
            <Wording text={text} />
          </li>
        ))}
      </ul>
    </details>
  );
}
