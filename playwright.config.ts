import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  // GitHub's computers are slower and share their time with others, so a test gets longer and another try there.
  timeout: process.env.CI ? 60000 : 30000,
  retries: process.env.CI ? 2 : 0,
  fullyParallel: true,
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'msedge',
    colorScheme: 'dark',
    // Otherwise every test would first download the whole site. tests/offline.spec.ts turns them on.
    serviceWorkers: 'block',
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 60000,
  },
})
