import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader } from "@repo/ui/components/card";
import { DevLoginButton } from "@/components/auth/dev-login-button";
import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/shell/logo";
import { signIn } from "@/core/auth/actions";
import { devLoginEnabled, devSignIn } from "@/core/auth/dev-login";

export const metadata: Metadata = {
  title: "Sign in · Family App",
  robots: { index: false, follow: false },
};

// Outside the (app) group: no header or menu until you're signed in.
export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-8 px-4 py-[max(2rem,env(safe-area-inset-top))]">
      <Logo />
      <Card>
        <CardHeader>
          <h1 className="type-h2">Sign in</h1>
          <CardDescription>
            This is our family&apos;s app. Ask an admin if you need an account.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <LoginForm action={signIn} />
          {devLoginEnabled() ? <DevLoginButton action={devSignIn} /> : null}
        </CardContent>
      </Card>
    </main>
  );
}
