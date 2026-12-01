import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { copyTemplate, removeTemplate, saveTemplate } from "./actions/templates";
import { fetchExercises, fetchTemplate } from "./api";
import { TemplateEditor, TemplateEditorSkeleton } from "./components/template-editor";
import { TemplatePreview } from "./components/template-preview";
import { fitnessModule } from "./module";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Template · Family App" };

// The id is only known per request, so the page is read inside Suspense. The person edits their own templates
// and looks at (and copies) everyone else's.
async function TemplateContent({ params }: Props) {
  const { id } = await params;
  const [user, template, exercises] = await Promise.all([
    getCurrentUser(),
    fetchTemplate(id),
    fetchExercises(),
  ]);
  if (!template) notFound();
  const mine = template.ownerId === user.id;

  return (
    <>
      <PageHeader module={fitnessModule} back title={template.name} />
      {mine ? (
        <TemplateEditor
          template={template}
          exercises={exercises}
          actions={{ save: saveTemplate, remove: removeTemplate }}
        />
      ) : (
        <TemplatePreview
          template={template}
          copy={user.role === "guest" ? undefined : copyTemplate}
        />
      )}
    </>
  );
}

export default function TemplatePage({ params }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <CardBoundary label="Template" title="Couldn't load the template">
        <Suspense fallback={<TemplateEditorSkeleton />}>
          <TemplateContent params={params} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
