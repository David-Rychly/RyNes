import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dishes } from "../fixtures";
import { DishPicker } from "./dish-picker";

const meta = {
  title: "Health/Dish picker",
  component: DishPicker,
  args: {
    meal: { slot: "lunch", day: "Today" },
    dishes,
    currentId: undefined,
    onChoose: () => {},
    onClose: () => {},
  },
} satisfies Meta<typeof DishPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Choosing: Story = {};

export const AlreadyChosen: Story = { args: { currentId: "chilli" } };

export const NoDishes: Story = { args: { dishes: [] } };
