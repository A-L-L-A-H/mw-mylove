import { NextResponse, type NextRequest } from "next/server";
import {
  AFFILIATE_COOKIE_NAME,
  AFFILIATE_COOKIE_TTL_SECONDS,
  sanitizeAffiliateRef,
} from "@mw/seo";
import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  type SupportedLocale,
} from "@mw/portal";

const LOCALE_COOKIE_NAME = "mw_locale";
const LOCALE_HEADER_NAME = "x-mw-locale";
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function detectAcceptLanguage(header: string | null): SupportedLocale {
  if (!header) return DEFAULT_LOCALE;
  for (const part of header.split(",")) {
    const tag = part.trim().split(";")[0]?.toLowerCase().split("-")[0];
    if (isSupportedLocale(tag)) return tag;
  }
  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/");
  const maybeLocale = segments[1]?.toLowerCase();

  let locale: SupportedLocale;
  let response: NextResponse;

  if (isSupportedLocale(maybeLocale)) {
    locale = maybeLocale;
    const strippedPath = "/" + segments.slice(2).join("/");
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname =
      strippedPath === "/" ? "/" : strippedPath.replace(/\/+$/, "") || "/";
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(LOCALE_HEADER_NAME, locale);
    response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
    response.cookies.set(LOCALE_COOKIE_NAME, locale, {
      maxAge: LOCALE_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  } else {
    const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
    locale = isSupportedLocale(cookieLocale)
      ? cookieLocale
      : detectAcceptLanguage(request.headers.get("accept-language"));
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(LOCALE_HEADER_NAME, locale);
    response = NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  const ref = sanitizeAffiliateRef(request.nextUrl.searchParams.get("ref"));
  if (ref) {
    response.cookies.set(AFFILIATE_COOKIE_NAME, ref, {
      httpOnly: true,
      maxAge: AFFILIATE_COOKIE_TTL_SECONDS,
      path: "/",
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
