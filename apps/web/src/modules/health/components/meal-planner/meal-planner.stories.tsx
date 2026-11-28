import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dishes, fail, health, meals, storyToday, succeed } from "../fixtures";
import { MealPlanner } from "./meal-planner";
import { MealPlannerSkeleton } from "./meal-planner-skeleton";

const actions = { setMeal: succeed, fill: async () => ({ status: "done", added: 12 }) as const };

const meta = {
  title: "Health/Meal planner",
  component: MealPlanner,
  parameters: { layout: "padded" },
  args: { dishes, meals, today: storyToday, profile: health.profile, canEdit: true, actions },
} satisfies Meta<typeof MealPlanner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Within the target, leftovers, a day over the target and open days. */
export const Default: Story = {};

export const FastDay: Story = { args: { profile: { ...health.profile!, fastDay: 1 }, meals: [] } };

export const FastDayWithFamilyMeals: Story = {
  args: { profile: { ...health.profile!, fastDay: 1 } },
};

export const NextWeek: Story = { args: { initialWeek: 1 } };

export const NothingPlanned: Story = { args: { meals: [] } };

export const NoDishes: Story = { args: { meals: [], dishes: [] } };

export const ViewOnly: Story = { args: { canEdit: false, profile: null } };

export const ServerDown: Story = {
  name: "Error · server down",
  args: { actions: { setMeal: fail, fill: fail } },
};

export const Loading: Story = { render: () => <MealPlannerSkeleton /> };
