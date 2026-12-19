import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  use: { baseURL: 'http://localhost:3100', trace: 'off' },
  webServer: {
    command: 'npx next dev -p 3100',
    url: 'http://localhost:3100',
    timeout: 180_000,
    reuseExistingServer: true,
    env: { DATA_SOURCE: 'fixture', NEXT_PUBLIC_WHATSAPP_NUMBER: '081234567890' },
  },
})
