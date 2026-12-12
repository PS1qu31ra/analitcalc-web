import { NextRequest, NextResponse } from "next/server";
import { COOKIE, REFRESH_COOKIE, loginUrl, validateSession } from "./lib/sso";

export async function middleware(request: NextRequest) {
  const idToken = request.cookies.get(COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  const session = await validateSession(idToken, refreshToken);

  if (session.ok) {
    const response = NextResponse.next();
    if (session.refreshed) {
      response.cookies.set(COOKIE, session.idToken, {
        httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 3600,
      });
      if (session.refreshToken) {
        response.cookies.set(REFRESH_COOKIE, session.refreshToken, {
          httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400,
        });
      }
    }
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Acesso não autorizado" }, { status: 401 });
  }
  const response = NextResponse.redirect(loginUrl(request.nextUrl.pathname + request.nextUrl.search));
  response.cookies.delete(COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/((?!api/analitbot-conhecimento/sso(?:/|$)|_next/static|_next/image|favicon.ico|icon.png).*)"],
};
