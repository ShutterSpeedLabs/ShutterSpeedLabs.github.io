import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const files = ['index.html', 'teachers/index.html']
for (const id of readdirSync('sims')) files.push(join('sims', id, 'index.html'))

const extra = `    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
`

for (const file of files) {
  const before = readFileSync(file, 'utf8')
  if (before.includes('manifest.webmanifest')) continue
  const after = before.replace(/(\s*)(<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg" \/>)/, `$1$2\n${extra.trimEnd()}`)
  if (after === before) {
    console.log(`skipped ${file} (no favicon link)`)
    continue
  }
  writeFileSync(file, after)
  console.log(`linked ${file}`)
}
