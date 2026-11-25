import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppHeader } from "./app-header";
import { DensityPicker } from "./density-picker";
import { FullPageMenu, ModuleNav } from "./full-page-menu";
import { Logo } from "./logo";
import { SchemePicker } from "./scheme-picker";
import { SignedInCard, SignedInCardSkeleton } from "./signed-in-card";
import { TodayDate } from "./today-date";

const meta = {
  title: "App/Shell",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const signOut = async () => {};
const account = <SignedInCard name="David" roleLabel="Admin" signOut={signOut} />;

export const Header: Story = { render: () => <AppHeader account={account} /> };

/** Open it with the Menu button. */
export const Menu: Story = { render: () => <FullPageMenu account={account} /> };

/** Open it with the Menu button: an admin also sees admin-only modules (Interview prep). */
export const MenuAdmin: Story = {
  name: "Menu · admin",
  render: () => <FullPageMenu account={account} nav={<ModuleNav isAdmin />} />,
};

/** Open it with the Menu button: the account is still loading. */
export const MenuLoadingAccount: Story = {
  name: "Menu · account loading",
  render: () => <FullPageMenu account={<SignedInCardSkeleton />} />,
};

export const SignedIn: Story = {
  name: "Signed in",
  render: () => (
    <div className="flex max-w-sm flex-col gap-3">
      {account}
      <SignedInCard name="Jana" roleLabel="Family" signOut={signOut} />
      <SignedInCard name="Petr Novák" roleLabel="Guest" signOut={signOut} />
    </div>
  ),
};

export const SignedInLoading: Story = {
  name: "Signed in · loading",
  render: () => (
    <div className="max-w-sm">
      <SignedInCardSkeleton />
    </div>
  ),
};

/** Changes the scheme for real; the toolbar Scheme setting is restored on the next story. */
export const SchemePickerLarge: Story = { name: "Scheme picker", render: () => <SchemePicker /> };
export const SchemePickerSmall: Story = { name: "Scheme picker · small", render: () => <SchemePicker size="sm" /> };

/** Changes the spacing for real: Auto, Roomy or Compact. */
export const DensityPicker_: Story = {
  name: "Spacing picker",
  render: () => (
    <div className="max-w-sm">
      <DensityPicker />
    </div>
  ),
};

export const Brand: Story = { name: "Logo", render: () => <Logo /> };

/** The dashboard's title: the page name with today's date under it. */
export const PageTitle: Story = {
  name: "Page title",
  render: () => (
    <header className="flex flex-col gap-1">
      <h1 className="type-h1">Home</h1>
      <p className="text-muted-foreground">
        <TodayDate />
      </p>
    </header>
  ),
};
