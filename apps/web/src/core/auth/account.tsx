import { Greeting } from "@/components/shell/greeting";
import { SignedInCard } from "@/components/shell/signed-in-card";
import { signOut } from "./actions";
import { getCurrentUser, ROLE_LABEL } from "./session";

/** The signed-in card for the menu. Reads the session, so render it inside <Suspense>. */
export async function Account() {
  const user = await getCurrentUser();
  return <SignedInCard name={user.name} roleLabel={ROLE_LABEL[user.role]} signOut={signOut} />;
}

/** "Good morning, David": the greeting with the signed-in user's first name. Render it inside <Suspense>. */
export async function UserGreeting() {
  const user = await getCurrentUser();
  return <Greeting name={user.name.split(" ")[0]} />;
}
