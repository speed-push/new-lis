import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_PAGE_PREFIXES = ["/dashboard"];
const PROTECTED_API_PREFIXES = ["/api/patients", "/api/reports", "/api/chat"];

function hasPrefix(pathname: string, prefixes: string[]) {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default async function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  const response = NextResponse.next();

  if (pathname.startsWith("/embed/")) {
    const allowOrigins = (process.env.ALLOWED_EMBED_ORIGINS ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const requestOrigin = request.headers.get("origin");
    const allowOrigin =
      requestOrigin && allowOrigins.includes(requestOrigin) ? requestOrigin : "";

    if (allowOrigin) {
      response.headers.set("Access-Control-Allow-Origin", allowOrigin);
      response.headers.set("Vary", "Origin");
      response.headers.set("Access-Control-Allow-Credentials", "true");
    }
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const isAuthenticated = Boolean(token);

  const isProtectedPage = hasPrefix(pathname, PROTECTED_PAGE_PREFIXES);
  const isProtectedApi = hasPrefix(pathname, PROTECTED_API_PREFIXES);
  const isLoginPage = pathname === "/login";

  if (isProtectedApi && !isAuthenticated) {
    return NextResponse.json(
      { success: false, error: "未认证" },
      { status: 401 }
    );
  }

  if (isProtectedPage && !isAuthenticated) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoginPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
