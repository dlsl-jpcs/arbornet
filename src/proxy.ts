import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The admin panel has no real login yet (it's a frontend-only demo), so production serves it only
 * when ADMIN_PREVIEW=1 is set. Remove this gate once real authentication is in place.
 */
export function proxy(request: NextRequest) {
  const isAdmin = request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/");
  if (isAdmin && process.env.NODE_ENV === "production" && process.env.ADMIN_PREVIEW !== "1") {
    return new NextResponse("Not found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/admin/:path*" };
