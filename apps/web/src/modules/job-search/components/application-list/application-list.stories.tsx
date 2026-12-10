import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NO_FILTERS } from "../../lib";
import { applications, cvs, today } from "../fixtures";
import { ApplicationList } from "./application-list";
import { ApplicationListSkeleton } from "./application-list-skeleton";

const meta = {
  title: "Job search/Application list",
  component: ApplicationList,
  parameters: { layout: "padded" },
  args: { applications, cvs, today },
} satisfies Meta<typeof ApplicationList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every status shows up: sent, waiting, offer, denied, withdrawn, ghosted and ignored. */
export const Default: Story = {};

export const StillInPlay: Story = { args: { initialFilters: { ...NO_FILTERS, status: "active" } } };

/** Saved from a job link, not sent yet. */
export const Drafts: Story = { args: { initialFilters: { ...NO_FILTERS, status: "draft" } } };

export const Ghosted: Story = { args: { initialFilters: { ...NO_FILTERS, status: "ghosted" } } };

export const Searched: Story = { args: { initialFilters: { ...NO_FILTERS, query: "micro-frontend" } } };

export const NothingMatches: Story = {
  args: { initialFilters: { ...NO_FILTERS, query: "Google" } },
};

export const Empty: Story = { args: { applications: [] } };

export const Loading: Story = { render: () => <ApplicationListSkeleton /> };
