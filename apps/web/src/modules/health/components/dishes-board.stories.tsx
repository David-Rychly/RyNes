import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DishesBoard } from "./dishes-board";
import { dishes, succeed } from "./fixtures";

const meta = {
  title: "Health/Dishes board",
  component: DishesBoard,
  parameters: { layout: "padded" },
  args: { dishes, canEdit: true, actions: { save: succeed, remove: succeed } },
} satisfies Meta<typeof DishesBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Add, edit and remove against a pretend server. */
export const Default: Story = {};

export const ViewOnly: Story = { args: { canEdit: false } };
