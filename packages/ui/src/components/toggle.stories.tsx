import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, Star } from "lucide-react";
import { Toggle } from "./toggle";

const meta = {
  title: "Base/Toggle",
  component: Toggle,
  args: { children: "Only mine", variant: "outline", size: "default", disabled: false },
  argTypes: {
    variant: { control: "select", options: ["default", "outline"] },
    size: { control: "select", options: ["sm", "default", "lg"] },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One setting that is on or off, shown as a pressed button. */
export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline">Off</Toggle>
      <Toggle variant="outline" defaultPressed>
        On
      </Toggle>
      <Toggle variant="outline" disabled>
        Disabled
      </Toggle>
      <Toggle aria-label="Beep when rest is over">
        <Bell />
      </Toggle>
      <Toggle aria-label="Favourite" defaultPressed>
        <Star />
      </Toggle>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline">Default</Toggle>
      <Toggle variant="outline" size="lg">
        Large
      </Toggle>
    </div>
  ),
};
