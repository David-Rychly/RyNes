import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Label } from "./label";
import { Switch } from "./switch";

const meta = {
  title: "Base/Switch",
  component: Switch,
  args: { defaultChecked: true, disabled: false },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** For settings that apply immediately. If the change waits for Save, use a checkbox. */
export const Playground: Story = {
  render: (args) => (
    <div className="flex max-w-sm items-center justify-between gap-3">
      <Label htmlFor="notify">Tell everyone when it is bought</Label>
      <Switch id="notify" {...args} />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      {[
        { id: "s1", label: "Remind me the evening before", props: { defaultChecked: true } },
        { id: "s2", label: "Share my list with Grandma", props: {} },
        { id: "s3", label: "Small: show prices", props: { size: "sm" as const, defaultChecked: true } },
        { id: "s4", label: "Only admins can change this", props: { disabled: true } },
      ].map(({ id, label, props }) => (
        <div key={id} className="flex items-center justify-between gap-3">
          <Label htmlFor={id}>{label}</Label>
          <Switch id={id} {...props} />
        </div>
      ))}
    </div>
  ),
};
