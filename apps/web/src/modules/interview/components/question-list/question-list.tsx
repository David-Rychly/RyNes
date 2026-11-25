import { MessageCircleQuestion } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import type { AnswerMode, QuestionView } from "../types";
import { ExpandAll } from "./expand-all";
import { OpenFromHash } from "./open-from-hash";
import { QuestionItem } from "./question-item";

const LIST_ID = "questions";

/**
 * The topic's questions, each folded to its title. The main card of a topic page.
 * `initialMode` sets how every answer starts (stories); otherwise each starts technical.
 */
export function QuestionList({ questions, initialMode }: { questions: QuestionView[]; initialMode?: AnswerMode }) {
  const count = questions.length;

  return (
    <Card>
      <CardHeader className="grid-cols-[1fr_auto]">
        <CardTitle>
          <span className="type-num">{count}</span> {count === 1 ? "question" : "questions"}
        </CardTitle>
        {count > 0 ? <ExpandAll listId={LIST_ID} /> : null}
      </CardHeader>

      {count === 0 ? (
        <EmptyState
          icon={<MessageCircleQuestion />}
          title="No questions here yet"
          description="Add them to this topic's Markdown file and they show up here."
        />
      ) : (
        <div id={LIST_ID} className="flex flex-col">
          {questions.map((question) => (
            <QuestionItem key={question.slug} question={question} initialMode={initialMode} />
          ))}
        </div>
      )}
      <OpenFromHash />
    </Card>
  );
}
