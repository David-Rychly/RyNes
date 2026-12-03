import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppHeader } from "./app-header";
import { DensityPicker } from "./density-picker";
import { FullPageMenu, ModuleNav } from "./full-page-menu";
import { Logo } from "./logo";
import { PageNav } from "./page-nav";
import { SchemePicker } from "./scheme-picker";
import { TodayDate } from "./today-date";
import { UserMenu, UserMenuSkeleton } from "./user-menu";

const meta = {
  title: "App/Shell",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const signOut = () => new Promise<void>((resolve) => setTimeout(resolve, 1500));
const user = <UserMenu name="David" roleLabel="Admin" signOut={signOut} />;

/** Pages in the header from 1024px; below that the Menu button opens them full-page. */
export const Header: Story = { render: () => <AppHeader user={user} /> };

export const HeaderAdmin: Story = {
  name: "Header · admin",
  render: () => <AppHeader user={user} pageNav={<PageNav isAdmin />} nav={<ModuleNav isAdmin />} />,
};

export const HeaderLoadingUser: Story = {
  name: "Header · user loading",
  render: () => <AppHeader user={<UserMenuSkeleton />} />,
};

/** Open it with the Menu button (narrow the canvas below 1024px to see it in the header). */
export const Menu: Story = {
  render: () => <FullPageMenu />,
};

/** Open it with the Menu button: an admin also sees admin-only modules (Interview prep). */
export const MenuAdmin: Story = {
  name: "Menu · admin",
  render: () => <FullPageMenu nav={<ModuleNav isAdmin />} />,
};

/** Click a name to open Settings and Sign out; signing out shows its pending state. */
export const UserMenus: Story = {
  name: "User menu",
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {user}
      <UserMenu name="Jana" roleLabel="Family" signOut={signOut} />
      <UserMenu name="Petr Novák" roleLabel="Guest" signOut={signOut} />
      <UserMenuSkeleton />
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
