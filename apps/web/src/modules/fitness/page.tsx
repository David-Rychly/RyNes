import { PageHeader } from "@/components/page-header";
import { SubpageLinks } from "@/components/subpage-links";
import { SUBPAGES } from "./constants";
import { fitnessModule } from "./module";

export const metadata = { title: `${fitnessModule.name} · Family App` };

// Templates and workouts join the exercises here as they're built.
export default function FitnessPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={fitnessModule}
        title={fitnessModule.name}
        description="Your training, set by set."
      />
      <SubpageLinks label="Fitness pages" links={SUBPAGES} />
    </section>
  );
}
