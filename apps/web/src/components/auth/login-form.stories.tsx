import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import type { SignInState } from "@/core/auth/actions";
import { LoginForm } from "./login-form";

const fails = (error: string) => async (): Promise<SignInState> => ({ status: "failed", error });

const meta = {
  title: "App/Sign in",
  component: LoginForm,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
  args: { action: fails("That email and password don't match.") },
} satisfies Meta<typeof LoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

async function signIn(canvasElement: HTMLElement, email: string, password: string) {
  const canvas = within(canvasElement);
  if (email) await userEvent.type(canvas.getByLabelText("Email"), email);
  if (password) await userEvent.type(canvas.getByLabelText("Password"), password);
  await userEvent.click(canvas.getByRole("button", { name: /sign in/i }));
  return canvas;
}

export const Idle: Story = {};

export const Invalid: Story = {
  name: "Missing or bad fields",
  play: async ({ canvasElement }) => {
    const canvas = await signIn(canvasElement, "jana", "");
    await expect(await canvas.findByText("Enter your password.")).toBeVisible();
  },
};

export const SigningIn: Story = {
  name: "Signing in",
  args: { action: () => new Promise<SignInState>(() => {}) },
  play: async ({ canvasElement }) => {
    const canvas = await signIn(canvasElement, "jana@rynes.cz", "correct horse");
    await expect(await canvas.findByRole("button", { name: /signing in/i })).toBeDisabled();
  },
};

export const WrongPassword: Story = {
  name: "Wrong password",
  play: async ({ canvasElement }) => {
    const canvas = await signIn(canvasElement, "jana@rynes.cz", "wrong one");
    await expect(await canvas.findByRole("alert")).toHaveTextContent("don't match");
  },
};

export const ServerDown: Story = {
  name: "Server unreachable",
  args: { action: fails("Couldn't reach the server. Try again in a moment.") },
  play: async ({ canvasElement }) => {
    await signIn(canvasElement, "jana@rynes.cz", "correct horse");
  },
};
