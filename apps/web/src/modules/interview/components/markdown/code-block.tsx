import { cn } from "@repo/ui/lib/utils";
import { CODE_BLOCK_CLASS, LANGUAGE_LABEL } from "./constants";
import { highlight } from "./highlight";

/** A fenced code block, highlighted on the server. */
export async function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const html = await highlight(code, lang);
  const label = LANGUAGE_LABEL[lang] ?? lang;

  return (
    <figure className={cn(CODE_BLOCK_CLASS, "flex flex-col")}>
      <figcaption className="border-b px-4 py-1.5 type-small text-subtle">{label}</figcaption>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
