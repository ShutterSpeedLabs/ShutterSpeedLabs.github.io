import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ids = readdirSync('src/sims')
const entries = []

for (const id of ids) {
  const path = join('src', 'sims', id, 'main.ts')
  let code = readFileSync(path, 'utf8')
  const re = new RegExp(`notesKey: 'notes\\.${id}',\\n  notes: \`([\\s\\S]*?)\`,\\n`)
  const match = code.match(re)
  if (!match) {
    console.log(`skip ${id} (no inline notes)`)
    continue
  }
  entries.push(`  'notes.${id}': \`${match[1]}\`,`)
  code = code.replace(re, `notesKey: 'notes.${id}',\n`)
  writeFileSync(path, code)
}

const enPath = 'src/lib/i18n/en.ts'
let en = readFileSync(enPath, 'utf8')
en = en.replace(/\n\}\n$/, `\n${entries.join('\n')}\n}\n`)
writeFileSync(enPath, en)
console.log(`moved ${entries.length} English notes into i18n/en.ts`)
