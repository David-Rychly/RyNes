import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MultiSelect, type MultiSelectOption } from "./multi-select";

const statuses: MultiSelectOption<string>[] = [
  { value: "active", label: "Still in play", count: 8 },
  { value: "draft", label: "Draft", count: 2 },
  { value: "sent", label: "Sent", count: 5 },
  { value: "waiting", label: "Waiting", count: 3 },
  { value: "offer", label: "Offer", count: 1 },
  { value: "ghosted", label: "Ghosted", count: 4 },
];

function Demo({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <div className="w-64">
      <MultiSelect options={statuses} value={value} onValueChange={setValue} placeholder="All" />
    </div>
  );
}

const meta = {
  title: "App/Multi select",
  component: Demo,
  parameters: { layout: "padded" },
  args: { initial: [] },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing picked: the placeholder says what that means. */
export const NothingPicked: Story = {};

export const OnePicked: Story = { args: { initial: ["active"] } };

export const SeveralPicked: Story = { args: { initial: ["draft", "sent"] } };

/** More than fit on one line: the rest become "+N". */
export const Overflowing: Story = { args: { initial: ["active", "draft", "sent", "waiting", "ghosted"] } };
