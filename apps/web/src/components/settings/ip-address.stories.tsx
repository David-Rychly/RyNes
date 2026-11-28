import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IpAddressRow } from "./ip-address";

const meta = {
  title: "App/IP address",
  component: IpAddressRow,
  parameters: { layout: "padded" },
  decorators: [(Story) => <dl className="max-w-xl">{Story()}</dl>],
  args: { label: "This device", hint: "Your phone or computer, as the internet sees it." },
} satisfies Meta<typeof IpAddressRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = { args: { state: { status: "ready", ip: "203.0.113.24" } } };

export const Loading: Story = { args: { state: { status: "loading" } } };

export const Failed: Story = { args: { state: { status: "failed" } } };
