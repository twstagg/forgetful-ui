import { defineConfig, devices } from '@playwright/test'
import { loadEnv } from 'vite'

const fileEnv = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '')
const port = Number(process.env.FORGETFUL_UI_PORT ?? fileEnv.FORGETFUL_UI_PORT ?? 5174) || 5174
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: '/tmp/forgetful-ui-playwright-results',
  use: {
    baseURL,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
})
