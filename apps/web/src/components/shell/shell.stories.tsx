import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppHeader } from "./app-header";
import { FullPageMenu } from "./full-page-menu";
import { Greeting, GreetingHeading, GreetingSkeleton, TodayDate } from "./greeting";
import { Logo } from "./logo";
import { SchemePicker } from "./scheme-picker";
import { SignedInCard, SignedInCardSkeleton } from "./signed-in-card";

const meta = {
  title: "App/Shell",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const signOut = async () => {};
const account = <SignedInCard name="David" roleLabel="Admin" signOut={signOut} />;

export const Header: Story = { render: () => <AppHeader account={account} /> };

/** Open it with the Menu button. The scheme picker inside it recolors this whole page. */
export const Menu: Story = { render: () => <FullPageMenu account={account} /> };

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

export const Brand: Story = { name: "Logo", render: () => <Logo /> };

export const Greeting_: Story = {
  name: "Greeting",
  render: () => (
    <div className="flex flex-col gap-3">
      <span className="type-label text-subtle">
        <TodayDate />
      </span>
      <GreetingHeading>
        <Greeting name="Mom" />
      </GreetingHeading>
    </div>
  ),
};

export const GreetingLoading: Story = {
  name: "Greeting · loading",
  render: () => <GreetingSkeleton />,
};

/** Shown when the signed-in user couldn't be loaded. */
export const GreetingWithoutName: Story = {
  name: "Greeting · no name",
  render: () => (
    <GreetingHeading>
      <Greeting />
    </GreetingHeading>
  ),
};
