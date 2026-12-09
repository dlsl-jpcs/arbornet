import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAuthConfigured, SESSION_COOKIE, verifySessionToken } from "@/lib/admin/auth";

/**
 * Admin gate. With an admin account configured (see `npm run admin:create`), every /admin page
 * except the login page needs a valid session cookie. With no account configured, development
 * stays open for the demo and production returns 404.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isAuthConfigured()) {
    if (process.env.NODE_ENV === "production") return new NextResponse("Not found", { status: 404 });
    return NextResponse.next();
  }

  if (pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySessionToken(token, process.env.ADMIN_SESSION_SECRET)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: "/admin/:path*" };
