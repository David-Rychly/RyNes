import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { health } from "../fixtures";
import { PlanCard } from "./plan-card";
import { PlanCardSkeleton } from "./plan-card-skeleton";

const profile = health.profile!;
const targets = health.targets!;

const meta = {
  title: "Health/Plan card",
  component: PlanCard,
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
  args: { profile, targets, onEdit: () => {} },
} satisfies Meta<typeof PlanCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithFastDay: Story = { args: { profile: { ...profile, fastDay: 1 } } };

export const TargetReached: Story = {
  args: { targets: { ...targets, kgToGo: 0, expectedBy: null } },
};

export const NotOnTheWay: Story = {
  args: { targets: { ...targets, weeklyKg: 0, expectedBy: null } },
};

export const Loading: Story = { render: () => <PlanCardSkeleton /> };
