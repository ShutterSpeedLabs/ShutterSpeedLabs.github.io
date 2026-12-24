import { en } from './i18n/en'
import { hi } from './i18n/hi'

export type Locale = 'en' | 'hi'

const messages: Record<Locale, Record<string, string>> = { en, hi }
const isLocale = (value: string | null): value is Locale => value === 'en' || value === 'hi'

let locale: Locale = 'en'

try {
  const saved = localStorage.getItem('k12.locale')
  if (isLocale(saved)) locale = saved
} catch {
  // Storage can be unavailable in private modes; fall back to English.
}

// A shared link opens in the sender's language without changing the visitor's own setting.
const asked = new URLSearchParams(location.search).get('lang')
if (isLocale(asked)) locale = asked

export function getLocale(): Locale {
  return locale
}

export function setLocale(next: Locale): void {
  locale = next
  try {
    localStorage.setItem('k12.locale', next)
  } catch {
    // Ignore storage failures.
  }
}

export function t(key: string): string {
  return messages[locale][key] ?? messages.en[key] ?? key
}

/** Pick a label by locale; handy for on-canvas text without extra keys. */
export function L(en: string, hi: string): string {
  return locale === 'hi' ? hi : en
}
