import type { Meta, StoryObj } from "@storybook/nextjs-vite";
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
export const SaveFails: Story = { args: { actions: { save: fail, remove: fail } } };

export const Loading: Story = { render: () => <TemplateEditorSkeleton /> };
