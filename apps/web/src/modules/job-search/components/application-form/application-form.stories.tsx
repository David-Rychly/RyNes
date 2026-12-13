import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import { applications, cvs, draft, mews, today } from "../fixtures";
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

/** Three events on the timeline, two contacts, and the posting, letter and CV version that went with the application. */
export const Editing: Story = {};

export const New: Story = { args: { application: null } };

/** Save as draft says it's working while it saves a job not applied to yet. */
export const SavingAsDraft: Story = {
  args: { application: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/^company/i), "GoodData");
    await userEvent.click(canvas.getByRole("button", { name: "Save as draft" }));
    await expect(await canvas.findByRole("button", { name: "Saving draft…" })).toBeDisabled();
  },
};

/** Waiting, but quiet for more than 20 days after the last step. */
export const Ghosted: Story = { args: { application: applications.find((a) => a.id === "a5")! } };

export const Offer: Story = { args: { application: applications.find((a) => a.id === "a3")! } };

/** Not sent yet: no steps can be added, and Mark as sent saves it as sent today. */
export const Draft: Story = { args: { application: draft } };

/** Mark as sent says it's working while it saves. */
export const MarkingAsSent: Story = {
  args: { application: draft },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Add event" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Mark as sent" }));
    await expect(await canvas.findByRole("button", { name: "Marking as sent…" })).toBeDisabled();
  },
};

/** Marking as sent fails: the error shows and it's still a draft. */
export const MarkAsSentFails: Story = {
  args: {
    application: draft,
    actions: {
      save: async () => ({ status: "failed", error: "Couldn't reach the server. Try again in a moment." }),
      remove: async () => ({ status: "done" }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Mark as sent" }));
    await expect(await canvas.findByText(/couldn't reach the server/i)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Mark as sent" })).toBeEnabled();
  },
};

export const NoCvVersionsYet: Story = { args: { application: null, cvs: [] } };

/** No company, a link without https:// and an event with nothing said: each error shows at its field. */
export const Invalid: Story = {
  args: { application: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/link to the job posting/i), "mews.com/careers");
    await userEvent.click(canvas.getByRole("button", { name: "Add event" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Call with recruiter" }));
    await userEvent.clear(canvas.getByLabelText("What happened"));
    await userEvent.click(canvas.getByRole("button", { name: "Save application" }));
    await expect(await canvas.findByText("Add the company name so you can find it later.")).toBeVisible();
    await expect(canvas.getByText("Start the link with https://")).toBeVisible();
    await expect(canvas.getByText("Say what happened.")).toBeVisible();
  },
};

/** A contact without a name and an email that isn't one: each error shows at its field. */
export const InvalidContact: Story = {
  args: { application: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/^company/i), "Mews");
    await userEvent.click(canvas.getByRole("button", { name: "Add a contact" }));
    await userEvent.type(canvas.getByLabelText(/^email/i), "eva.mews.com");
    await userEvent.click(canvas.getByRole("button", { name: "Save application" }));
    await expect(await canvas.findByText("Add their name.")).toBeVisible();
    await expect(canvas.getByText("That doesn't look like an email address.")).toBeVisible();
  },
};

/** Change opens every CV version; picking one updates the Applied entry. */
export const ChangeCv: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Fullstack, Next\.js project first/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change" }));
    await userEvent.click(await screen.findByRole("radio", { name: /Senior React, general/ }));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    await expect(await canvas.findByText("CV: Senior React, general")).toBeVisible();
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
