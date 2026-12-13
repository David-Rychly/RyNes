import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Application } from "@repo/shared/job-search";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { todayKey } from "@/lib/days";
import { removeApplication, saveApplication } from "./actions/applications";
import { fetchApplication, fetchApplications, fetchCvs } from "./api";
import { ApplicationForm, ApplicationFormSkeleton } from "./components/application-form";
import { formatDate } from "./lib";
import { jobSearchModule } from "./module";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Application · Family App" };

const BACK = { href: "/job-search/applications", label: "Applications" };
const ACTIONS = { save: saveApplication, remove: removeApplication };

/** The form with what it needs around it: the CV versions and the sources used so far. */
async function Form({ application }: { application: Application | null }) {
  // Reading the session first: the date may only be read once the request is being rendered.
  const [, cvs, all] = await Promise.all([getCurrentUser(), fetchCvs(), fetchApplications()]);
  const sources = [...new Set(all.map((a) => a.source).filter(Boolean))];
  return (
    <ApplicationForm
      application={application}
      cvs={cvs}
      sources={sources}
      today={todayKey(new Date())}
      actions={ACTIONS}
    />
  );
}

// The id is only known per request, so the page is read inside Suspense. Only the person's own are found.
async function Edit({ params }: Props) {
  const { id } = await params;
  const [, application] = await Promise.all([getCurrentUser(), fetchApplication(id)]);
  if (!application) notFound();
  const today = todayKey(new Date());
  const verb = application.isDraft ? "Saved" : "Applied";
  const applied = `${verb} ${formatDate(application.appliedOn, today)}${application.source ? ` via ${application.source}` : ""}`;
  return (
    <>
      <PageHeader module={jobSearchModule} back={BACK} title={application.company} description={applied} />
      <Form application={application} />
    </>
  );
}

export function NewApplication() {
  return (
    <>
      <PageHeader
        module={jobSearchModule}
        back={BACK}
        title="New application"
        description="Fill in what you know, you can add the rest later."
      />
      <Form application={null} />
    </>
  );
}

export default function ApplicationPage({ params }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <CardBoundary label="Application" title="Couldn't load the application">
        <Suspense fallback={<ApplicationFormSkeleton />}>
          <Edit params={params} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
