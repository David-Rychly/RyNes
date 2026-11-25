import { NextResponse, type NextRequest } from "next/server";
import { verifyToken } from "@repo/shared/auth-token";
import { ADMIN_ONLY_HREFS } from "./modules/registry";
import { jwtSecret, SESSION_COOKIE } from "./core/auth/cookie";

const isAdminOnly = (pathname: string) =>
  ADMIN_ONLY_HREFS.some((href) => pathname === href || pathname.startsWith(`${href}/`));

/**
 * The gate in front of every page: without a valid session cookie, go to sign-in, and only admins may open
 * admin-only modules. The API checks the token again on every call, so this is about keeping strangers and
 * crawlers off the pages, not the data's only guard.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const claims = token ? await verifyToken(token, jwtSecret()) : null;
  const { pathname, search } = request.nextUrl;

  if (claims) {
    if (claims.role !== "admin" && isAdminOnly(pathname)) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  // Everything except sign-in, Next.js assets, and what a phone needs to install the app before signing in.
  matcher: [
    "/((?!login|_next/static|_next/image|manifest\\.webmanifest|sw\\.js|offline\\.html|version$|favicon\\.ico|robots\\.txt|.*\\.(?:png|svg|ico|webp|jpg)$).*)",
  ],
};
