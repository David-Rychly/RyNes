import type { CreateUser, Role } from "@repo/shared/auth";
import type { AccountFormState } from "@/core/users/actions";

export type FormAction = (prev: AccountFormState, form: FormData) => Promise<AccountFormState>;

export type AccountActions = {
  add: (values: CreateUser) => Promise<AccountFormState>;
  setPassword: (id: string, prev: AccountFormState, form: FormData) => Promise<AccountFormState>;
  remove: (id: string) => Promise<AccountFormState>;
};

export const ROLES: { value: Role; label: string }[] = [
  { value: "member", label: "Family" },
  { value: "guest", label: "Guest" },
  { value: "admin", label: "Admin" },
];
export const roleLabel = (role: Role) => ROLES.find((r) => r.value === role)?.label ?? role;

export const IDLE: AccountFormState = { status: "idle" };
