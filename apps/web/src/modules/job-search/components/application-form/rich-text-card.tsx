import { useId } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { RichTextEditor } from "./rich-text-editor";

/** A side card holding one formatted text: the job posting or the cover letter. */
export function RichTextCard({
  title,
  description,
  initialHtml,
  onChange,
}: {
  title: string;
  description: string;
  initialHtml: string;
  onChange: (html: string) => void;
}) {
  const id = useId();
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle id={id}>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <RichTextEditor labelledBy={id} initialHtml={initialHtml} onChange={onChange} />
    </Card>
  );
}
