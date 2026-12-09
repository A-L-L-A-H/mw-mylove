import enMessages from "./messages/en.json" with { type: "json" };
import idMessages from "./messages/id.json" with { type: "json" };
import arMessages from "./messages/ar.json" with { type: "json" };

export const GATE_LOCALES = ["en", "id", "ar"] as const;
export type GateLocale = (typeof GATE_LOCALES)[number];

export type GateDictionary = Record<string, any>;

export const gateMessages: Record<GateLocale, GateDictionary> = {
  en: enMessages as GateDictionary,
  id: idMessages as GateDictionary,
  ar: arMessages as GateDictionary,
};

export function isGateLocale(value: unknown): value is GateLocale {
  return (
    typeof value === "string" &&
    (GATE_LOCALES as readonly string[]).includes(value.toLowerCase())
  );
}

export function gateDictionary(locale: string | null | undefined): GateDictionary {
  const normalized = isGateLocale(locale) ? (locale!.toLowerCase() as GateLocale) : "en";
  return gateMessages[normalized] ?? gateMessages.en ?? gateMessages.id ?? {};
}

export function localeDirection(locale: string | null | undefined): "ltr" | "rtl" {
  return locale?.toLowerCase() === "ar" ? "rtl" : "ltr";
}
