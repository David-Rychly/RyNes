import { useId } from "react";
import { ErrorLine } from "@/components/form/field";
import { RichTextEditor } from "../rich-text-editor";

/** A formatted text with its title and a line on what it is for: the job posting or the cover letter. */
export function RichTextField({
  title,
  description,
  initialHtml,
  error,
  onChange,
}: {
  title: string;
  description: string;
  initialHtml: string;
  error?: string;
  onChange: (html: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <span id={id} className="type-label">
          {title}
        </span>
        <p className="type-small text-muted-foreground">{description}</p>
      </div>
      <RichTextEditor labelledBy={id} initialHtml={initialHtml} onChange={onChange} />
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </div>
  );
}
