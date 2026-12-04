import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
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

const weighIn = async (canvasElement: HTMLElement, kg: string) => {
  const canvas = within(canvasElement);
  await userEvent.type(canvas.getByLabelText("Weight (kg)"), kg);
  await userEvent.click(canvas.getByRole("button", { name: "Save weigh-in" }));
  return canvas;
};

export const SavingFails: Story = {
  name: "Error · saving fails",
  args: { onSave: fail },
  play: async ({ canvasElement }) => {
    const canvas = await weighIn(canvasElement, "91,5");
    await expect(await canvas.findByRole("alert")).toBeVisible();
  },
};

export const InvalidWeight: Story = {
  name: "Invalid · weight out of range",
  play: async ({ canvasElement }) => {
    const canvas = await weighIn(canvasElement, "9");
    await expect(await canvas.findByText("Weight is between 30 and 300 kg.")).toBeVisible();
  },
};

export const Loading: Story = { render: () => <WeightCardSkeleton /> };
