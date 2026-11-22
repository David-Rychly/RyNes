import { SignedInCard } from "@/components/shell/signed-in-card";
import { signOut } from "./actions";
import { getCurrentUser, ROLE_LABEL } from "./session";

/** The signed-in card for the menu. Reads the session, so render it inside <Suspense>. */
export async function Account() {
  const user = await getCurrentUser();
  return <SignedInCard name={user.name} roleLabel={ROLE_LABEL[user.role]} signOut={signOut} />;
}
