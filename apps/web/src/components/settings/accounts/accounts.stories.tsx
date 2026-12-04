import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import type { User } from "@repo/shared/auth";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import type { AccountFormState } from "@/core/users/actions";
import {
  AccountsCard,
  AccountsCardSkeleton,
  AddAccountForm,
  RemoveAccountView,
  SetPasswordForm,
  type AccountActions,
} from ".";

const meta = {
  title: "App/Family accounts",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const david: User = {
  id: "1",
  name: "David",
  email: "david@rynes.cz",
  role: "admin",
  createdAt: "2026-11-21T08:00:00Z",
};
const family: User[] = [
  david,
  { id: "2", name: "Jana", email: "jana@rynes.cz", role: "member", createdAt: "2026-11-21T08:05:00Z" },
  { id: "3", name: "Petr Novák", email: "petr.novak@example.com", role: "guest", createdAt: "2026-11-22T09:30:00Z" },
];

const done = async (): Promise<AccountFormState> => ({ status: "done" });
const actions: AccountActions = { add: done, setPassword: done, remove: done };

/** Dialog contents need an open dialog around them. */
function Open({ children }: { children: ReactNode }) {
  return (
    <Dialog open>
      <DialogContent>{children}</DialogContent>
    </Dialog>
  );
}

export const List: Story = {
  render: () => <AccountsCard users={family} currentUserId="1" actions={actions} />,
};

export const OnlyYou: Story = {
  name: "Only you",
  render: () => <AccountsCard users={[david]} currentUserId="1" actions={actions} />,
};

export const Loading: Story = { render: () => <AccountsCardSkeleton /> };

const fails = (error: string) => async (): Promise<AccountFormState> => ({ status: "failed", error });

/** Fills in the add-someone form (dialogs render in a portal, so this looks in the whole body) and sends it. */
async function addJana(name = "Jana", email = "jana@rynes.cz", password = "kvetina-2026") {
  const body = within(document.body);
  if (name) await userEvent.type(body.getByLabelText("Name"), name);
  if (email) await userEvent.type(body.getByLabelText("Email"), email);
  if (password) await userEvent.type(body.getByLabelText("Password"), password);
  await userEvent.click(body.getByRole("button", { name: "Add account" }));
  return body;
}

export const AddSomeone: Story = {
  name: "Add someone",
  render: () => (
    <Open>
      <AddAccountForm action={done} />
    </Open>
  ),
};

export const AddSomeoneInvalid: Story = {
  name: "Add someone · missing details",
  render: () => (
    <Open>
      <AddAccountForm action={done} />
    </Open>
  ),
  play: async () => {
    const body = await addJana("", "jana", "short");
    await expect(await body.findByText("Add their name.")).toBeVisible();
    await expect(body.getByText("That doesn't look like an email address.")).toBeVisible();
    await expect(body.getByText("Use at least 8 characters for the password.")).toBeVisible();
  },
};

export const AddSomeoneAdding: Story = {
  name: "Add someone · adding",
  render: () => (
    <Open>
      <AddAccountForm action={() => new Promise<AccountFormState>(() => {})} />
    </Open>
  ),
  play: async () => {
    const body = await addJana();
    await expect(await body.findByRole("button", { name: "Adding…" })).toBeDisabled();
  },
};

export const AddSomeoneEmailTaken: Story = {
  name: "Add someone · email taken",
  render: () => (
    <Open>
      <AddAccountForm action={fails("Someone already signs in with that email.")} />
    </Open>
  ),
  play: async () => {
    const body = await addJana();
    await expect(await body.findByRole("alert")).toHaveTextContent("already signs in");
  },
};

async function changePassword(password: string) {
  const body = within(document.body);
  await userEvent.type(body.getByLabelText("Password"), password);
  await userEvent.click(body.getByRole("button", { name: "Change password" }));
  return body;
}

export const NewPassword: Story = {
  name: "New password",
  render: () => (
    <Open>
      <SetPasswordForm name="Jana" action={done} />
    </Open>
  ),
};

export const NewPasswordTooShort: Story = {
  name: "New password · too short",
  render: () => (
    <Open>
      <SetPasswordForm name="Jana" action={done} />
    </Open>
  ),
  play: async () => {
    const body = await changePassword("kvet");
    await expect(await body.findByText("Use at least 8 characters for the password.")).toBeVisible();
  },
};

export const NewPasswordFailed: Story = {
  name: "New password · failed",
  render: () => (
    <Open>
      <SetPasswordForm name="Jana" action={fails("Couldn't reach the server. Try again in a moment.")} />
    </Open>
  ),
  play: async () => {
    const body = await changePassword("kvetina-2026");
    await expect(await body.findByRole("alert")).toHaveTextContent("Couldn't reach the server");
  },
};

export const NewPasswordChanged: Story = {
  name: "New password · changed",
  render: () => (
    <Open>
      <SetPasswordForm name="Jana" action={done} />
    </Open>
  ),
  play: async () => {
    const body = await changePassword("kvetina-2026");
    await expect(await body.findByRole("status")).toHaveTextContent("Password changed");
  },
};

export const Remove: Story = {
  render: () => (
    <Open>
      <RemoveAccountView name="Petr Novák" state={{ status: "idle" }} pending={false} />
    </Open>
  ),
};

export const RemoveFailed: Story = {
  name: "Remove · failed",
  render: () => (
    <Open>
      <RemoveAccountView
        name="Petr Novák"
        state={{ status: "failed", error: "Couldn't reach the server. Try again in a moment." }}
        pending={false}
      />
    </Open>
  ),
};
