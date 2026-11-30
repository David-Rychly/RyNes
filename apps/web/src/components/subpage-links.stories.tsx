import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CalendarDays, Dumbbell, Utensils } from "lucide-react";
import { SubpageLinks } from "./subpage-links";

const meta = {
  title: "App/Subpage links",
  component: SubpageLinks,
  parameters: { layout: "padded" },
  args: {
    label: "Health pages",
    links: [
      {
        href: "/health/planner",
        name: "Meal planner",
        summary: "The next two weeks",
        icon: CalendarDays,
      },
      { href: "/health/dishes", name: "Dishes", summary: "Add, change or remove", icon: Utensils },
    ],
  },
} satisfies Meta<typeof SubpageLinks>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const One: Story = {
  args: {
    label: "Fitness pages",
    links: [
      { href: "/fitness/exercises", name: "Exercises", summary: "86 exercises", icon: Dumbbell },
    ],
  },
};
