import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const src = readFileSync('src/lib/i18n.ts', 'utf8')
const enMatch = src.match(/en: \{\n([\s\S]*?)\n {2}\},\n {2}hi: \{/)
const hiMatch = src.match(/hi: \{\n([\s\S]*?)\n {2}\},\n\}/)
if (!enMatch || !hiMatch) throw new Error('Could not parse the message dictionaries')

mkdirSync('src/lib/i18n', { recursive: true })
writeFileSync('src/lib/i18n/en.ts', `export const en: Record<string, string> = {\n${enMatch[1]}\n}\n`)
writeFileSync('src/lib/i18n/hi.ts', `export const hi: Record<string, string> = {\n${hiMatch[1]}\n}\n`)

const tail = src.slice(src.indexOf('let locale'))
writeFileSync(
  'src/lib/i18n.ts',
  `import { en } from './i18n/en'
import { hi } from './i18n/hi'

export type Locale = 'en' | 'hi'

const messages: Record<Locale, Record<string, string>> = { en, hi }

${tail}`,
)
console.log('split i18n into i18n/en.ts, i18n/hi.ts and i18n.ts')
