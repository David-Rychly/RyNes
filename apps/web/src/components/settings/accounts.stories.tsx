import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { User } from "@repo/shared/auth";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import type { AccountFormState } from "@/core/users/actions";
import {
  AccountsCard,
  AccountsCardSkeleton,
  AddAccountFormView,
  RemoveAccountView,
  SetPasswordFormView,
  type AccountActions,
} from "./accounts";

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

export const AddSomeone: Story = {
  name: "Add someone",
  render: () => (
    <Open>
      <AddAccountFormView state={{ status: "idle" }} pending={false} />
    </Open>
  ),
};

export const AddSomeoneAdding: Story = {
  name: "Add someone · adding",
  render: () => (
    <Open>
      <AddAccountFormView state={{ status: "idle" }} pending />
    </Open>
  ),
};

export const AddSomeoneEmailTaken: Story = {
  name: "Add someone · email taken",
  render: () => (
    <Open>
      <AddAccountFormView state={{ status: "failed", error: "Someone already signs in with that email." }} pending={false} />
    </Open>
  ),
};

export const NewPassword: Story = {
  name: "New password",
  render: () => (
    <Open>
      <SetPasswordFormView name="Jana" state={{ status: "idle" }} pending={false} />
    </Open>
  ),
};

export const NewPasswordTooShort: Story = {
  name: "New password · too short",
  render: () => (
    <Open>
      <SetPasswordFormView
        name="Jana"
        state={{ status: "failed", error: "Use at least 8 characters for the password." }}
        pending={false}
      />
    </Open>
  ),
};

export const NewPasswordChanged: Story = {
  name: "New password · changed",
  render: () => (
    <Open>
      <SetPasswordFormView name="Jana" state={{ status: "done" }} pending={false} />
    </Open>
  ),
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
