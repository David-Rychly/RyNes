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

/** Folded to titles. Open one to see the answer, the original wordings and "Go deeper". */
export const Default: Story = { args: { questions } };

/** One question, asked one way, with no "Go deeper" section. */
export const SingleWording: Story = { name: "One wording, no deeper part", args: { questions: [questions[1]] } };

export const Empty: Story = { args: { questions: [] } };

export const Loading: Story = { args: { questions: [] }, render: () => <QuestionListSkeleton /> };
