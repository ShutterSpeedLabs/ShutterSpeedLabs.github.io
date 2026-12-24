import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const discover = (dir: string, keyPrefix: string) => {
  const abs = page(`./${dir}`)
  if (!existsSync(abs)) return {}
  return Object.fromEntries(
    readdirSync(abs, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => [`${keyPrefix}${entry.name}`, page(`./${dir}/${entry.name}/index.html`)]),
  )
}

const simInputs = discover('sims', '')

export default defineConfig({
  base: '/',
  build: {
    rollupOptions: {
      input: {
        home: page('./index.html'),
        teachers: page('./teachers/index.html'),
        browse: page('./browse/index.html'),
        progress: page('./progress/index.html'),
        homework: page('./homework/index.html'),
        learn: page('./learn/index.html'),
        'set-homework': page('./teachers/homework/index.html'),
        'test-paper': page('./teachers/test/index.html'),
        ...simInputs,
        ...discover('class', 'class-'),
        ...discover('subject', 'subject-'),
        ...discover('topic', 'topic-'),
      },
    },
  },
})
