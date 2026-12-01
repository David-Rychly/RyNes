import { Card } from "@repo/ui/components/card";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";

/** The template's name and note. */
export function TemplateFields({
  name,
  note,
  onName,
  onNote,
}: {
  name: string;
  note: string;
  onName: (name: string) => void;
  onNote: (note: string) => void;
}) {
  return (
    <Card className="gap-4 p-card">
      <Field id="template-name" label="Name">
        <Input
          id="template-name"
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder="e.g. Full body A"
          maxLength={60}
        />
      </Field>
      <Field id="template-note" label="Note" optional>
        <Input
          id="template-note"
          value={note}
          onChange={(e) => onNote(e.target.value)}
          placeholder="Anything to remember"
          maxLength={300}
        />
      </Field>
    </Card>
  );
}
