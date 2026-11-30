import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { created, fullBody } from "../fixtures";
import { TemplatePreview } from "./template-preview";

const jana = { ...fullBody, ownerId: "jana", ownerName: "Jana" };

const meta = {
  title: "Fitness/Template preview",
  component: TemplatePreview,
  parameters: { layout: "padded" },
  args: { template: jana, copy: created },
} satisfies Meta<typeof TemplatePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Jana's full-body day, to copy into your own. */
export const Default: Story = {};

/** A guest looks without copying. */
export const Guest: Story = { args: { copy: undefined } };

/** A template with nothing planned yet. */
export const Empty: Story = { args: { template: { ...jana, note: "", exercises: [] } } };
