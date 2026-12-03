import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DevLoginButton } from "./dev-login-button";

const meta = {
  title: "App/Dev sign in",
  component: DevLoginButton,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof DevLoginButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Shown under Sign in on localhost only. Clicking it here waits, then fails like a wrong password in .env.local. */
export const Default: Story = {
  args: {
    action: async () => {
      await new Promise((r) => setTimeout(r, 800));
      return { status: "failed", error: "That email and password don't match.", email: "" };
    },
  },
};
