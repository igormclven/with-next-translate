import { NextResponse, type NextRequest } from "next/server";
import { isLocale, resolveLocale } from "@/lib/i18n";

const localeCookieOptions = {
  path: "/",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 365,
  httpOnly: true,
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = resolveLocale(
    request.cookies.get("NEXT_LOCALE")?.value,
    request.headers.get("accept-language"),
  );

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}`;
    const response = NextResponse.redirect(url, 307);
    response.cookies.set("NEXT_LOCALE", locale, localeCookieOptions);
    return response;
  }

  const firstSegment = pathname.split("/")[1];

  if (isLocale(firstSegment)) {
    const response = NextResponse.next();
    response.cookies.set("NEXT_LOCALE", firstSegment, localeCookieOptions);
    return response;
  }

  if (firstSegment === "playground" || firstSegment === "guide") {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    const response = NextResponse.redirect(url, 307);
    response.cookies.set("NEXT_LOCALE", locale, localeCookieOptions);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
