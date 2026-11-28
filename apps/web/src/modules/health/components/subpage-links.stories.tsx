import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SubpageLinks } from "./subpage-links";

const meta = {
  title: "Health/Subpage links",
  component: SubpageLinks,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SubpageLinks>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
