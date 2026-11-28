import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card } from "@repo/ui/components/card";
import { fail, health, succeed } from "../fixtures";
import { ProfileForm } from "./profile-form";

const meta = {
  title: "Health/Profile form",
  component: ProfileForm,
  decorators: [(Story) => <Card className="max-w-lg">{Story()}</Card>],
  args: { profile: null, needsWeight: true, onSave: succeed },
} satisfies Meta<typeof ProfileForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Saving it empty shows the first thing to fix. */
export const FirstSetup: Story = {};

export const Editing: Story = {
  args: { profile: health.profile, needsWeight: false, onCancel: () => {} },
};

export const SavingFails: Story = {
  name: "Error · saving fails",
  args: { profile: health.profile, needsWeight: false, onSave: fail },
};
