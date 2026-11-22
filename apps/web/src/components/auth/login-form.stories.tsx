import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LoginFormView } from "./login-form";

const meta = {
  title: "App/Sign in",
  component: LoginFormView,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof LoginFormView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = { args: { state: { status: "idle" }, pending: false } };

export const SigningIn: Story = { name: "Signing in", args: { state: { status: "idle" }, pending: true } };

export const WrongPassword: Story = {
  name: "Wrong password",
  args: {
    state: { status: "failed", error: "That email and password don't match.", email: "jana@rynes.cz" },
    pending: false,
  },
};

export const ServerDown: Story = {
  name: "Server unreachable",
  args: {
    state: { status: "failed", error: "Couldn't reach the server. Try again in a moment.", email: "jana@rynes.cz" },
    pending: false,
  },
};
