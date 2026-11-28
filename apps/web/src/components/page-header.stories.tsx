import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HeartPulse } from "lucide-react";
import { PageHeader } from "./page-header";

const health = {
  id: "health",
  name: "Health",
  href: "/health",
  icon: HeartPulse,
  summary: "Meals and weight",
};

const meta = {
  title: "App/Page header",
  component: PageHeader,
  parameters: { layout: "padded" },
  args: { module: health, title: "Health" },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {};

export const Subpage: Story = {
  args: {
    back: true,
    title: "Meal planner",
    description: "Breakfast, lunch and dinner for the next two weeks.",
  },
};
