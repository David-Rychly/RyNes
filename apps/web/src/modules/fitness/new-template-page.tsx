import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { removeTemplate, saveTemplate } from "./actions/templates";
import { fetchExercises } from "./api";
import { TemplateEditor, TemplateEditorSkeleton } from "./components/template-editor";
import { fitnessModule } from "./module";

export const metadata = { title: "New template · Family App" };

// Guests can't make templates.
async function NewTemplate() {
  const [user, exercises] = await Promise.all([getCurrentUser(), fetchExercises()]);
  if (user.role === "guest") notFound();
  return (
    <>
      <PageHeader module={fitnessModule} back title="New template" />
      <TemplateEditor
        template={null}
        exercises={exercises}
        actions={{ save: saveTemplate, remove: removeTemplate }}
      />
    </>
  );
}

export default function NewTemplatePage() {
  return (
    <section className="flex flex-col gap-8">
      <CardBoundary label="New template" title="Couldn't load the exercises">
        <Suspense fallback={<TemplateEditorSkeleton />}>
          <NewTemplate />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
