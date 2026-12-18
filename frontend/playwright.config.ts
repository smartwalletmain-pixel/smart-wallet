import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    channel: process.env.PW_CHANNEL || undefined,
    baseURL: 'http://127.0.0.1:45173',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 45173 --strictPort',
    url: 'http://127.0.0.1:45173',
    env: { VITE_API_URL: 'http://127.0.0.1:43000' },
    reuseExistingServer: false,
  },
})
