import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, isValidSessionCookieValue } from "./lib/session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPage = pathname.startsWith("/admin") && pathname !== "/admin/login";

  if (isProtectedPage) {
    const cookie = request.cookies.get(COOKIE_NAME)?.value;
    if (!isValidSessionCookieValue(cookie)) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
