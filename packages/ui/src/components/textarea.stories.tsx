import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Label } from "./label";
import { Textarea } from "./textarea";

const meta = {
  title: "Base/Textarea",
  component: Textarea,
  args: { placeholder: "The big pack, not the small one" },
  decorators: [(Story) => <div className="flex max-w-sm flex-col gap-2">{Story()}</div>],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <>
      <Label htmlFor="note">Note</Label>
      <Textarea id="note" {...args} />
    </>
  ),
};

export const Invalid: Story = {
  render: () => (
    <>
      <Label htmlFor="note-bad">Note</Label>
      <Textarea
        id="note-bad"
        aria-invalid
        aria-describedby="note-bad-error"
        defaultValue={"x".repeat(12)}
      />
      <p id="note-bad-error" className="text-xs/relaxed text-destructive">
        Keep it under 10 characters so it fits on the list.
      </p>
    </>
  ),
};

export const Disabled: Story = {
  render: () => (
    <>
      <Label htmlFor="note-off">Note</Label>
      <Textarea id="note-off" disabled defaultValue="Only Mom can change this note." />
    </>
  ),
};
