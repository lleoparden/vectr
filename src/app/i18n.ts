/**
 * Localization scaffolding (Phase 9.7).
 *
 * One locale is shipped (`en`). Strings live in a message catalogue keyed by stable ids; the shell
 * can switch locale without changing call sites. This is scaffolding, not a claim that translated
 * catalogues exist: `SUPPORTED_LOCALES` lists exactly what ships.
 */

export const SUPPORTED_LOCALES = ['en'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]

const CATALOGUES: Record<Locale, Record<string, string>> = {
  en: {
    'app.name': 'Vectr',
    'app.untitled': 'Untitled',
    'app.windowTitle': '{name} — Vectr',
  },
}

let activeLocale: Locale = 'en'

export function currentLocale(): Locale {
  return activeLocale
}

export function setLocale(locale: string): Locale {
  activeLocale = (SUPPORTED_LOCALES as readonly string[]).includes(locale) ? (locale as Locale) : 'en'
  return activeLocale
}

/** Looks up a message and interpolates `{name}` placeholders. Missing keys are returned verbatim. */
export function t(key: string, values: Record<string, string | number> = {}): string {
  const template = CATALOGUES[activeLocale][key] ?? key
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match,
  )
}
