import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SkeletonCard } from "@repo/ui/components/skeleton";
import { todaysMeals } from "./fixtures";
import { TodayMealsCard } from "./today-meals-card";

const meta = {
  title: "Health/Today's meals card",
  component: TodayMealsCard,
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
  args: {
    label: "Health",
    href: "/health",
    linkLabel: "Open Health",
    meals: todaysMeals,
    fast: false,
  },
} satisfies Meta<typeof TodayMealsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Planned: Story = {};

export const Empty: Story = { args: { meals: [] } };

export const FastDay: Story = { args: { meals: [], fast: true } };

export const FastDayWithFamilyMeals: Story = { args: { fast: true } };

export const Loading: Story = { render: () => <SkeletonCard rows={3} /> };
