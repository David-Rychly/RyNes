import type { ReactNode } from "react";
import { FullPageMenu } from "./full-page-menu";
import { Logo } from "./logo";
import { PageNav } from "./page-nav";

type Props = {
  /** The user menu (`UserMenu`), streamed in behind its own Suspense. */
  user: ReactNode;
  /** The pages in the header, shown on large screens; by default everyone's. */
  pageNav?: ReactNode;
  /** The module list in the full-page menu, used below large screens; see `FullPageMenu`. */
  nav?: ReactNode;
};

/** Logo and pages on the left; who is signed in on the right, then the menu button on smaller screens. */
export function AppHeader({ user, pageNav = <PageNav />, nav }: Props) {
  return (
    // Three columns, the outer two equal, so the pages sit in the middle of the header.
    <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
      <div className="flex">
        <Logo />
      </div>
      <div className="min-w-0">{pageNav}</div>
      <div className="flex min-w-0 items-center justify-end gap-2">
        {user}
        <FullPageMenu nav={nav} />
      </div>
    </header>
  );
}
