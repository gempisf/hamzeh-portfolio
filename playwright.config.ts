import { defineConfig } from '@playwright/test'
import { urls } from './src/urls.ts'

const live = process.env.LIVE_URL
const baseURL = live ? live.replace(/\/?$/, '/') : 'http://127.0.0.1:4174' + urls('production').base

export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: {
    baseURL,
    reducedMotion: 'reduce',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: live
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4174 --strictPort --bypass-lock',
        url: baseURL,
      },
})
