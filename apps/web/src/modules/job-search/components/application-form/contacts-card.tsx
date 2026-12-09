import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import type { ApplicationDraft } from "../../lib";
import { ContactRow } from "./contact-row";

/** The people to talk to about this application: a recruiter, a hiring manager, someone at an agency. */
export function ContactsCard() {
  const { control } = useFormContext<ApplicationDraft>();
  const people = useFieldArray({ control, name: "contacts" });
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>Contacts</CardTitle>
      </CardHeader>
      {people.fields.length === 0 ? (
        <p className="type-small text-muted-foreground">
          Nobody yet. Add the recruiter or whoever wrote to you, so their details are here when they call.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {people.fields.map((person, i) => (
            <ContactRow key={person.id} index={i} id={person.id} onRemove={() => people.remove(i)} />
          ))}
        </ul>
      )}
      <div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => people.append({ name: "", email: "", phone: "", role: "", company: "" })}
        >
          <Plus strokeWidth={1.75} />
          Add a contact
        </Button>
      </div>
    </Card>
  );
}
