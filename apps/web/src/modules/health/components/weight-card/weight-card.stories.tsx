import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fail, health, storyToday, succeed } from "../fixtures";
import { WeightCard } from "./weight-card";
import { WeightCardSkeleton } from "./weight-card-skeleton";

const meta = {
  title: "Health/Weight card",
  component: WeightCard,
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
  args: {
    weights: health.weights,
    targetKg: 82,
    today: storyToday,
    onSave: succeed,
    onRemove: () => {},
  },
} satisfies Meta<typeof WeightCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FirstWeighIn: Story = { args: { weights: health.weights.slice(-1) } };

export const TargetReached: Story = { args: { targetKg: 93 } };

export const SavingFails: Story = { name: "Error · saving fails", args: { onSave: fail } };

export const Loading: Story = { render: () => <WeightCardSkeleton /> };
