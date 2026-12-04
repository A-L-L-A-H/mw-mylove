"use client";

import { useRouter } from "next/navigation";
import { Button } from "@mw/ui/components/button";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@mw/portal";
import type { Locale } from "./lib/locale";

export function LanguageToggle({ locale }: { locale: Locale }) {
  const router = useRouter();

  function setLocale(nextLocale: Locale) {
    document.cookie = `mw_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  const current = SUPPORTED_LOCALES.indexOf(locale as SupportedLocale);
  const nextLocale = SUPPORTED_LOCALES[
    (current + 1) % SUPPORTED_LOCALES.length
  ] as SupportedLocale;
  const label: Record<SupportedLocale, string> = {
    id: "Indonesian",
    en: "English",
    ar: "Arabic",
  };

  return (
    <div className="language-toggle" aria-label="Choose language">
      <Button
        type="button"
        variant="ghost"
        size="xs"
        aria-label={`Switch language to ${label[nextLocale]}`}
        onClick={() => setLocale(nextLocale)}
      >
        {locale.toUpperCase()} <span aria-hidden="true">⌄</span>
      </Button>
    </div>
  );
}
