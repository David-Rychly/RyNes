import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dishes } from "../fixtures";
import { DishList } from "./dish-list";
import { DishListSkeleton } from "./dish-list-skeleton";

const meta = {
  title: "Health/Dish list",
  component: DishList,
  parameters: { layout: "padded" },
  args: { dishes, initialSlot: "lunch", onAdd: () => {}, onEdit: () => {} },
} satisfies Meta<typeof DishList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ViewOnly: Story = { args: { onAdd: undefined, onEdit: undefined } };

export const Empty: Story = { args: { dishes: [] } };

export const Loading: Story = { render: () => <DishListSkeleton /> };
