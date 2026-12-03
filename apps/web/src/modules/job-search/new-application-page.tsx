import { Suspense } from "react";
import { CardBoundary } from "@/components/states/card-boundary";
import { NewApplication } from "./application-page";
import { ApplicationFormSkeleton } from "./components/application-form";

export const metadata = { title: "New application · Family App" };

export default function NewApplicationPage() {
  return (
    <section className="flex flex-col gap-8">
      <CardBoundary label="New application" title="Couldn't open the form">
        <Suspense fallback={<ApplicationFormSkeleton />}>
          <NewApplication />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
