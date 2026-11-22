import { NextResponse, type NextRequest } from "next/server";
import { verifyToken } from "@repo/shared/auth-token";
import { jwtSecret, SESSION_COOKIE } from "./core/auth/cookie";

/**
 * The gate in front of every page: without a valid session cookie, go to sign-in. The API checks the token
 * again on every call, so this is about keeping strangers and crawlers off the pages, not the data's only guard.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token && (await verifyToken(token, jwtSecret()))) return NextResponse.next();

  const login = new URL("/login", request.url);
  const { pathname, search } = request.nextUrl;
  if (pathname !== "/") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  // Everything except sign-in, Next.js assets, and what a phone needs to install the app before signing in.
  matcher: [
    "/((?!login|_next/static|_next/image|manifest\\.webmanifest|sw\\.js|offline\\.html|version$|favicon\\.ico|robots\\.txt|.*\\.(?:png|svg|ico|webp|jpg)$).*)",
  ],
};
