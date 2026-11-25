import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { groups, popular } from "../fixtures";
import { MostAsked } from "./most-asked";
import { TopicIndex } from "./topic-index";
import { TopicIndexSkeleton } from "./topic-index-skeleton";
import { TopicLinks } from "./topic-links";

const meta = {
  title: "Interview prep/Topic index",
  component: TopicIndex,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof TopicIndex>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { groups } };

export const Loading: Story = { args: { groups }, render: () => <TopicIndexSkeleton /> };

/** Side card on the index page. */
export const MostAskedCard: Story = {
  name: "Asked most often",
  args: { groups },
  render: () => <MostAsked questions={popular} />,
};

/** Side card on a topic page, with the current topic marked. */
export const TopicNavigation: Story = {
  name: "Topic links",
  args: { groups },
  render: () => (
    <div className="max-w-xs">
      <TopicLinks groups={groups} currentId="react" />
    </div>
  ),
};
