import { ModuleNav } from "@/components/shell/full-page-menu";
import { PageNav } from "@/components/shell/page-nav";
import { getCurrentUser } from "./session";

/** The menu's module list for whoever is signed in. Reads the session, so render it inside <Suspense>. */
export async function MemberModuleNav() {
  const user = await getCurrentUser();
  return <ModuleNav isAdmin={user.role === "admin"} />;
}

/** The header's pages for whoever is signed in. Reads the session, so render it inside <Suspense>. */
export async function MemberPageNav() {
  const user = await getCurrentUser();
  return <PageNav isAdmin={user.role === "admin"} />;
}
