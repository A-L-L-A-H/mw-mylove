import { cookies, headers } from "next/headers";
import { isSupportedLocale, type SupportedLocale } from "@mw/portal";

export type Locale = SupportedLocale;

export async function getLocale(): Promise<Locale> {
  const headerStore = await headers();
  const headerLocale = headerStore.get("x-mw-locale");
  if (isSupportedLocale(headerLocale)) return headerLocale;

  const cookieStore = await cookies();
  const value = cookieStore.get("mw_locale")?.value;
  return isSupportedLocale(value) ? value : "en";
}
