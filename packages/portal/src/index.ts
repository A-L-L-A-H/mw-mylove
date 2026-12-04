export {
  AQEL_DISCLAIMER,
  COMPLIANCE_STANDARDS,
  ECOSYSTEM_REPOS,
  EPISTEMIC_LAYERS,
  MTIME_PROFILE_BADGE,
  NON_NORMATIVE_ADVISORY_BADGE,
  checkCan0011Violation,
  type EcosystemRepo,
  type EpistemicLayer,
} from "./constants.ts";
export {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  glossaryTerm,
  isSupportedLocale,
  messages,
  parseLocale,
  pickLocalized,
  translate,
  type MessageCatalog,
  type SupportedLocale,
} from "./i18n/index.ts";
export { resolveConfig, type PortalConfig } from "./config.ts";
export { renderPortalHtml, type RenderPortalHtmlOptions } from "./render.ts";
