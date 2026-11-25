import Link from "next/link";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { cn } from "@repo/ui/lib/utils";
import { topicHref, type TopicSummaryGroup } from "../types";

/** Every topic in a compact list, the current one marked. The side card of a topic page. */
export function TopicLinks({ groups, currentId }: { groups: TopicSummaryGroup[]; currentId: string }) {
  return (
    <Card variant="side" className="lg:sticky lg:top-6">
      <CardHeader>
        <CardTitle>Topics</CardTitle>
      </CardHeader>
      <nav aria-label="Interview topics" className="flex flex-col gap-4">
        {groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-1">
            <p className="type-small text-subtle">{group.title}</p>
            <ul className="flex flex-col">
              {group.topics.map((topic) => {
                const current = topic.id === currentId;
                return (
                  <li key={topic.id}>
                    <Link
                      href={topicHref(topic.id)}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-sm px-2 py-1 -mx-2 transition-colors hover:bg-secondary",
                        current && "bg-primary-soft text-primary-strong hover:bg-primary-soft",
                      )}
                    >
                      <span className="min-w-0 truncate">{topic.title}</span>
                      <span className="type-num type-small text-muted-foreground">{topic.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </Card>
  );
}
