import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { questions } from "../fixtures";
import { QuestionList } from "./question-list";
import { QuestionListSkeleton } from "./question-list-skeleton";

const meta = {
  title: "Interview prep/Question list",
  component: QuestionList,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-3xl">{Story()}</div>],
} satisfies Meta<typeof QuestionList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Folded to titles. Open one to see the answer, switch it to plain words, and open "Go deeper". */
export const Default: Story = { args: { questions } };

/** Every answer starts in plain words: the same thing told over coffee, with the same code. */
export const PlainWords: Story = { name: "Plain words", args: { questions, initialMode: "plain" } };

/** A question with no plain version and no "Go deeper": no switch, just the answer. */
export const AnswerOnly: Story = { name: "Answer only", args: { questions: [questions[1]] } };

export const Empty: Story = { args: { questions: [] } };

export const Loading: Story = { args: { questions: [] }, render: () => <QuestionListSkeleton /> };
