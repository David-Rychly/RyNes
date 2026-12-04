import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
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

/** Saving without a file, then picking one that isn't a PDF or Word file. */
export const UploadInvalid: Story = {
  name: "Uploading · no file, wrong file",
  args: { initialEditing: "new" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save CV version" }));
    await expect(await canvas.findByText("Choose the CV file first.")).toBeVisible();
    const photo = new File(["photo"], "holiday.jpg", { type: "image/jpeg" });
    await userEvent.upload(canvas.getByLabelText("File"), photo, { applyAccept: false });
    await expect(await canvas.findByText("Choose a PDF or Word file.")).toBeVisible();
  },
};

/** The upload can't start, so the reason shows above the buttons. */
export const UploadFails: Story = {
  name: "Uploading · upload fails",
  args: { initialEditing: "new" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cv = new File(["%PDF"], "cv-fullstack.pdf", { type: "application/pdf" });
    await userEvent.upload(canvas.getByLabelText("File"), cv);
    await userEvent.click(canvas.getByRole("button", { name: "Save CV version" }));
    await expect(await canvas.findByText("Uploads aren't set up in Storybook.")).toBeVisible();
  },
};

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
