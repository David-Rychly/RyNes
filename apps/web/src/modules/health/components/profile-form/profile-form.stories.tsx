import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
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

export const FirstSetup: Story = {};

/** Saving it empty shows what each field needs. */
export const FirstSetupInvalid: Story = {
  name: "First setup · saved empty",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save my numbers" }));
    await expect(await canvas.findByText("Check the birth year.")).toBeVisible();
    await expect(canvas.getByText("Height is between 120 and 230 cm.")).toBeVisible();
    await expect(canvas.getAllByText("Weight is between 30 and 300 kg.")).toHaveLength(2);
  },
};

export const Editing: Story = {
  args: { profile: health.profile, needsWeight: false, onCancel: () => {} },
};

export const SavingFails: Story = {
  name: "Error · saving fails",
  args: { profile: health.profile, needsWeight: false, onSave: fail },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save my numbers" }));
    await expect(await canvas.findByRole("alert")).toBeVisible();
  },
};
