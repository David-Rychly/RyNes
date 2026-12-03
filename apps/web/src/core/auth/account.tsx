import { UserMenu } from "@/components/shell/user-menu";
import { signOut } from "./actions";
import { getCurrentUser, ROLE_LABEL } from "./session";

/** The header's user menu. Reads the session, so render it inside <Suspense>. */
export async function Account() {
  const user = await getCurrentUser();
  return <UserMenu name={user.name} roleLabel={ROLE_LABEL[user.role]} signOut={signOut} />;
}
