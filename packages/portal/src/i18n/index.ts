import idMessages from "./messages/id.json" with { type: "json" };
import enMessages from "./messages/en.json" with { type: "json" };
import arMessages from "./messages/ar.json" with { type: "json" };
import glossary from "./glossary.json" with { type: "json" };

export const SUPPORTED_LOCALES = ["id", "en", "ar"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: SupportedLocale = "id";

export type MessageCatalog = Record<string, string>;

export const messages: Record<SupportedLocale, MessageCatalog> = {
  id: idMessages as MessageCatalog,
  en: enMessages as MessageCatalog,
  ar: arMessages as MessageCatalog,
};

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value.toLowerCase())
  );
}

export function parseLocale(value: string | null | undefined): SupportedLocale {
  return isSupportedLocale(value)
    ? (value!.toLowerCase() as SupportedLocale)
    : DEFAULT_LOCALE;
}

export function translate(locale: SupportedLocale, key: string): string {
  return messages[locale][key] ?? messages[DEFAULT_LOCALE][key] ?? key;
}

export function glossaryTerm(term: string, locale: SupportedLocale): string {
  const entry = (
    glossary as Record<string, Partial<Record<SupportedLocale, string>>>
  )[term];
  return entry?.[locale] ?? entry?.en ?? term;
}

export function pickLocalized(
  map: Record<SupportedLocale, unknown> | Record<string, unknown>,
  locale: SupportedLocale,
): unknown {
  const normalized = locale.toLowerCase() as SupportedLocale;
  const mapWithStringKeys = map as Record<string, unknown>;
  if (normalized in mapWithStringKeys) return mapWithStringKeys[normalized];
  if ("id" in mapWithStringKeys) return mapWithStringKeys.id;
  if ("en" in mapWithStringKeys) return mapWithStringKeys.en;
  return Object.values(mapWithStringKeys)[0] as unknown;
}
