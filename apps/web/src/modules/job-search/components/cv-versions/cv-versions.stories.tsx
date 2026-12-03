import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { applications, cvs, today, unusedCv } from "../fixtures";
import { CvVersions } from "./cv-versions";
import { CvVersionsSkeleton } from "./cv-versions-skeleton";
import { DeleteDialog } from "../delete-dialog";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const meta = {
  title: "Job search/CV versions",
  component: CvVersions,
  parameters: { layout: "padded" },
  args: {
    cvs: [unusedCv, ...cvs],
    applications,
    today,
    actions: {
      createUpload: async () => ({ error: "Uploads aren't set up in Storybook." }),
      save: async () => {
        await wait(800);
        return { status: "done" };
      },
      remove: async () => ({ status: "done" }),
    },
  },
} satisfies Meta<typeof CvVersions>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The newest version isn't used yet, so it's the only one with Delete. */
export const Default: Story = {};

export const Uploading: Story = { args: { initialEditing: "new" } };

export const Editing: Story = { args: { initialEditing: "cv2" } };

export const DeleteFails: Story = {
  args: {
    actions: {
      createUpload: async () => ({ error: "Uploads aren't set up in Storybook." }),
      save: async () => ({ status: "done" }),
      remove: async () => ({
        status: "failed",
        error: "Couldn't reach the server. Try again in a moment.",
      }),
    },
  },
};

const deleteArgs = {
  title: `Delete ${unusedCv.description}?`,
  description: `${unusedCv.fileName} goes from your CV versions. No application used it, so nothing else changes.`,
  trigger: { label: "Delete" },
  defaultOpen: true,
};

/** Delete asks in a dialog first. */
export const ConfirmDelete: Story = {
  render: () => <DeleteDialog {...deleteArgs} remove={async () => ({ status: "done" })} />,
};

/** Press Delete in the dialog: the error shows there, and the version stays. */
export const ConfirmDeleteFails: Story = {
  render: () => (
    <DeleteDialog
      {...deleteArgs}
      remove={async () => {
        await wait(600);
        return { status: "failed", error: "Couldn't reach the server. Try again in a moment." };
      }}
    />
  ),
};

export const Empty: Story = { args: { cvs: [] } };

export const Loading: Story = { render: () => <CvVersionsSkeleton /> };
