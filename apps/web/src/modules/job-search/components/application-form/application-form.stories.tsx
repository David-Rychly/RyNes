import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { applications, cvs, mews, today } from "../fixtures";
import { ApplicationForm } from "./application-form";
import { ApplicationFormSkeleton } from "./application-form-skeleton";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const meta = {
  title: "Job search/Application form",
  component: ApplicationForm,
  parameters: { layout: "padded", nextjs: { appDirectory: true } },
  args: {
    application: mews,
    cvs,
    sources: ["Company site", "jobs.cz", "LinkedIn"],
    today,
    actions: {
      save: async () => {
        await wait(800);
        return { status: "done", id: "a2" };
      },
      remove: async () => ({ status: "done" }),
    },
  },
} satisfies Meta<typeof ApplicationForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Posting, cover letter, three steps and the CV version that went with it. */
export const Editing: Story = {};

export const New: Story = { args: { application: null } };

/** Waiting, but quiet for more than 20 days after the last step. */
export const Ghosted: Story = { args: { application: applications.find((a) => a.id === "a5")! } };

export const Offer: Story = { args: { application: applications.find((a) => a.id === "a3")! } };

export const NoCvVersionsYet: Story = { args: { application: null, cvs: [] } };

/** No company, a link without https:// and a step with nothing said: each error shows at its field. */
export const Invalid: Story = {
  args: { application: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/link to the job posting/i), "mews.com/careers");
    await userEvent.click(canvas.getByRole("button", { name: "Call with recruiter" }));
    await userEvent.clear(canvas.getByLabelText("What happened"));
    await userEvent.click(canvas.getByRole("button", { name: "Save application" }));
    await expect(await canvas.findByText("Add the company name so you can find it later.")).toBeVisible();
    await expect(canvas.getByText("Start the link with https://")).toBeVisible();
    await expect(canvas.getByText("Say what happened.")).toBeVisible();
  },
};

export const SaveFails: Story = {
  args: {
    actions: {
      save: async () => ({
        status: "failed",
        error: "Couldn't reach the server. Try again in a moment.",
      }),
      remove: async () => ({ status: "done" }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save application" }));
    await expect(await canvas.findByText(/couldn't reach the server/i)).toBeVisible();
  },
};

/** Delete application asks in a dialog; here the delete fails, so the error shows there. */
export const DeleteFails: Story = {
  args: {
    actions: {
      save: async () => ({ status: "done", id: "a2" }),
      remove: async () => {
        await wait(600);
        return { status: "failed", error: "Couldn't reach the server. Try again in a moment." };
      },
    },
  },
};

export const Loading: Story = { render: () => <ApplicationFormSkeleton /> };
