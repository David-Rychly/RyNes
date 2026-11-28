import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DishMeta } from "./dish-meta";
import { FastNote } from "./fast-note";
import { dishes } from "./fixtures";

const meta = {
  title: "Health/Small parts",
  component: DishMeta,
  args: { dish: dishes.find((d) => d.id === "wrap")! },
} satisfies Meta<typeof DishMeta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const QuickDish: Story = {};

export const CookAheadDish: Story = { args: { dish: dishes.find((d) => d.id === "chilli")! } };

export const FastDayNote: Story = { render: () => <FastNote /> };
