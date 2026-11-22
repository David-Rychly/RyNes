import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { ErrorState } from "@repo/ui/components/error-state";
import { doneTodayStats, householdStats, noStreakStats, people, stats } from "./fixtures";
import { StreakCard, TaskProgress, TaskProgressSkeleton, WeekCard } from "./task-progress";

const meta = {
  title: "Home tasks/Streak",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Household, David and Zarina: the pills switch both cards. */
export const Default: Story = { render: () => <TaskProgress stats={stats} people={people} /> };

export const OnlyOnePerson: Story = {
  name: "One person · no switch",
  render: () => <TaskProgress stats={{ household: householdStats, byPerson: {} }} people={[]} />,
};

export const TodayOpen: Story = {
  name: "Streak · today still open",
  render: () => <StreakCard stats={householdStats} who={null} />,
};

export const TodayDone: Story = {
  name: "Streak · today done",
  render: () => <StreakCard stats={doneTodayStats} who={null} />,
};

export const PersonStreak: Story = {
  name: "Streak · one person",
  render: () => <StreakCard stats={stats.byPerson["p-david"]!} who="David" />,
};

export const NoStreak: Story = {
  name: "Streak · none yet",
  render: () => <StreakCard stats={noStreakStats} who={null} />,
};

export const Week: Story = { name: "Last 7 days", render: () => <WeekCard stats={householdStats} who={null} /> };

export const WeekGoalMet: Story = {
  name: "Last 7 days · goal met",
  render: () => <WeekCard stats={doneTodayStats} who={null} />,
};

export const WeekEmpty: Story = {
  name: "Last 7 days · nothing done",
  render: () => <WeekCard stats={noStreakStats} who="Zarina" />,
};

export const Loading: Story = { render: () => <TaskProgressSkeleton /> };

export const Failed: Story = {
  name: "Error",
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Streak</CardTitle>
      </CardHeader>
      <ErrorState title="Couldn't load the streak" onRetry={() => {}} />
    </Card>
  ),
};
