"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  gateDictionary,
  isGateLocale,
  localeDirection,
  type GateDictionary,
  type GateLocale,
} from "@mw/portal";

export type Locale = GateLocale;
export type Direction = "ltr" | "rtl";

export const i18n = {
  defaultLocale: "en" as const,
  locales: ["en", "id", "ar"] as const,
  langDirection: { en: "ltr", id: "ltr", ar: "rtl" } as const,
};

export interface TranslationContextValue {
  readonly locale: Locale;
  readonly direction: Direction;
  readonly dictionary: GateDictionary;
  readonly setLocale: (next: Locale) => void;
}

const DEFAULT_DICT = gateDictionary(i18n.defaultLocale);

const FALLBACK: TranslationContextValue = {
  locale: i18n.defaultLocale,
  direction: "ltr",
  dictionary: DEFAULT_DICT,
  setLocale: () => {},
};

export const TranslationContext = createContext<TranslationContextValue | null>(null);

const LOCALE_STORAGE_KEY = "mw_locale";

function applyDocumentLocale(next: Locale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = next;
  document.documentElement.dir = localeDirection(next);
}

function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isGateLocale(raw) ? (raw!.toLowerCase() as Locale) : null;
  } catch {
    return null;
  }
}

function writeStoredLocale(next: Locale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // storage unavailable — keep in-memory
  }
}

export function getLocaleFromPath(pathname?: string | null): Locale | null {
  if (!pathname) return null;
  const first = pathname.split("/").filter(Boolean)[0];
  return isGateLocale(first) ? (first!.toLowerCase() as Locale) : null;
}

export function getLocalizedUrl(pathname: string, locale: Locale): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length && isGateLocale(parts[0])) parts.shift();
  return `/${locale}/${parts.join("/")}`.replace(/\/$/, "") || `/${locale}`;
}

export function useTranslation(): TranslationContextValue {
  return useContext(TranslationContext) ?? FALLBACK;
}

export function useSanctuaryLocale(): TranslationContextValue {
  return useTranslation();
}

export function TranslationWrapper({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(i18n.defaultLocale);

  useEffect(() => {
    const stored = readStoredLocale();
    if (stored) setLocaleState(stored);
  }, []);

  useEffect(() => {
    applyDocumentLocale(locale);
    writeStoredLocale(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);

  const value = useMemo<TranslationContextValue>(
    () => ({
      locale,
      direction: localeDirection(locale),
      dictionary: gateDictionary(locale),
      setLocale,
    }),
    [locale, setLocale],
  );

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}
