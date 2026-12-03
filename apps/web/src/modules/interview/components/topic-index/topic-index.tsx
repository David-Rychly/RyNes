import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@repo/ui/components/card";
import { topicHref, type TopicSummary, type TopicSummaryGroup } from "../types";

function TopicRow({ topic }: { topic: TopicSummary }) {
  return (
    <li className="border-t first:border-t-0">
      <Link
        href={topicHref(topic.id)}
        className="group flex items-center gap-4 rounded-md py-row transition-colors hover:text-primary-strong"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="type-body-strong">{topic.title}</span>
          <span className="type-small text-muted-foreground">{topic.summary}</span>
        </span>
        <span className="type-num text-muted-foreground">{topic.count}</span>
        <ChevronRight
          className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
          strokeWidth={1.75}
          aria-hidden
        />
      </Link>
    </li>
  );
}

/** Every topic, grouped, with how many questions each has. The main card of the index page. */
export function TopicIndex({ groups }: { groups: TopicSummaryGroup[] }) {
  return (
    <Card className="gap-8">
      {groups.map((group) => (
        <section key={group.title} aria-labelledby={`group-${group.title}`} className="flex flex-col gap-1">
          <h2 id={`group-${group.title}`} className="type-h3">
            {group.title}
          </h2>
          <ul className="flex flex-col">
            {group.topics.map((topic) => (
              <TopicRow key={topic.id} topic={topic} />
            ))}
          </ul>
        </section>
      ))}
    </Card>
  );
}
