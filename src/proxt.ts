import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "devblog_session";
const PROTECTED_PREFIXES = ["/posts", "/about", "/users", "/status"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !req.cookies.get(SESSION_COOKIE_NAME)?.value) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/posts/:path*", "/about/:path*", "/users/:path*", "/status/:path*"],
};