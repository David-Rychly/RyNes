import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { created, exercises, fail, fullBody, succeed } from "../fixtures";
import { TemplateEditor } from "./template-editor";
import { TemplateEditorSkeleton } from "./template-editor-skeleton";

const meta = {
  title: "Fitness/Template editor",
  component: TemplateEditor,
  parameters: { layout: "padded" },
  args: { template: fullBody, exercises, actions: { save: created, remove: succeed } },
} satisfies Meta<typeof TemplateEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A full-body day with a warm-up, a timed plank and mixed reps. Tap a summary to edit its sets. */
export const Default: Story = {};

/** A new template before any exercise is added. */
export const New: Story = { args: { template: null } };

/** Saving fails, so the error shows above the buttons. */
export const SaveFails: Story = {
  args: { actions: { save: fail, remove: fail } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Note"), " ");
    await userEvent.click(canvas.getByRole("button", { name: "Save template" }));
    await expect(await canvas.findByRole("alert")).toBeVisible();
  },
};

/** No name, and a weight that isn't a number: each error shows where it is. */
export const Invalid: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(canvas.getByLabelText("Name"));
    await userEvent.click(canvas.getAllByRole("button", { name: /edit sets/i })[0]!);
    const [kg] = canvas.getAllByLabelText(/^kg, set 1/);
    await userEvent.clear(kg!);
    await userEvent.type(kg!, "lots");
    await userEvent.click(canvas.getByRole("button", { name: /save template|saved/i }));
    await expect(await canvas.findByText("Give the template a name.")).toBeVisible();
    await expect(canvas.getByText("Use a number.")).toBeVisible();
  },
};

export const Loading: Story = { render: () => <TemplateEditorSkeleton /> };
