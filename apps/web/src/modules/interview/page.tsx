import { PageHeader } from "@/components/page-header";
import { getTopics } from "./api";
import { MostAsked, TopicIndex } from "./components/topic-index";
import { TOPIC_GROUPS } from "./content/topics";
import { countQuestions, countWordings, mostAsked, toSummaryGroups } from "./lib";
import { interviewModule } from "./module";

export const metadata = { title: `${interviewModule.name} · Family App` };

// Static: the content is bundled, so the page is built once. Only admins get here (see src/proxy.ts).
export default function InterviewPage() {
  const topics = getTopics();
  const questions = countQuestions(topics);
  const wordings = countWordings(topics);

  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={interviewModule}
        title={interviewModule.name}
        description={
          <>
            <span className="type-num">{questions}</span> answers covering{" "}
            <span className="type-num">{wordings}</span> questions from real frontend interviews.
          </>
        }
      />
      <div className="grid max-w-6xl items-start gap-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <TopicIndex groups={toSummaryGroups(TOPIC_GROUPS, topics)} />
        <MostAsked questions={mostAsked(topics)} />
      </div>
    </section>
  );
}
