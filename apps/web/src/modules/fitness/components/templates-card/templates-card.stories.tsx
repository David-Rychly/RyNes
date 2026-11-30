import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { created, fail, templates } from "../fixtures";
import { TemplatesCard } from "./templates-card";
import { TemplatesCardSkeleton } from "./templates-card-skeleton";

const meta = {
  title: "Fitness/Templates card",
  component: TemplatesCard,
  parameters: { layout: "padded" },
  args: { templates, userId: "david", copy: created },
} satisfies Meta<typeof TemplatesCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two of David's full-body days, and Jana's legs day to copy. */
export const Default: Story = {};

/** Nothing of their own yet, with someone else's to copy. */
export const NoneOfYourOwn: Story = { args: { userId: "petr" } };

/** Nobody has made a template. */
export const Empty: Story = { args: { templates: [] } };

/** Copying fails, so a toast says why. */
export const CopyFails: Story = { args: { copy: fail } };

/** A guest can look but not copy or make templates. */
export const Guest: Story = { args: { userId: "guest", copy: undefined } };

export const Loading: Story = { render: () => <TemplatesCardSkeleton /> };
