import { getLocale } from './i18n'
import type { Worksheet } from './worksheets'

/** Loads the worksheets in the visitor's language only. */
export const loadWorksheets = async (): Promise<Record<string, Worksheet>> =>
  getLocale() === 'hi' ? (await import('./worksheets-hi')).worksheetsHi : (await import('./worksheets')).worksheets
