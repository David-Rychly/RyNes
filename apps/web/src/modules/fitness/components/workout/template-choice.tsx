import { Card, CardTitle } from "@repo/ui/components/card";
import { Segmented } from "@/components/form/segmented";

const OPTIONS = { keep: { label: "Keep it as it was" }, update: { label: "Update template" } };

/** What changed against the template, and whether to make today the new plan. */
export function TemplateChoice({
  name,
  changes,
  update,
  onChange,
}: {
  name: string;
  changes: string[];
  update: boolean;
  onChange: (update: boolean) => void;
}) {
  return (
    <Card variant="side" className="gap-3 p-card">
      <div>
        <CardTitle>Update the {name} template?</CardTitle>
        <p className="text-muted-foreground">
          You changed a few things today. Next time starts from your weights either way.
        </p>
      </div>
      <ul className="list-disc pl-5">
        {changes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <Segmented
        id="template-choice"
        label="The template"
        options={OPTIONS}
        value={update ? "update" : "keep"}
        onChange={(v) => onChange(v === "update")}
      />
    </Card>
  );
}
