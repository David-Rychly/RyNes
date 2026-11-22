import "server-only";
import { UserList, type User } from "@repo/shared/auth";
import { apiFetch } from "@/lib/api";

/** Everyone who can sign in, oldest first. Admins only; the API answers 403 to anyone else. */
export async function fetchUsers(): Promise<User[]> {
  const res = await apiFetch("/api/users");
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return UserList.parse(await res.json());
}
