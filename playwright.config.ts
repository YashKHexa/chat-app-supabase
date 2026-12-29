import { defineConfig } from '@playwright/test'

// Tests the production build against the local Supabase stack.
// Start the stack first with `npx supabase start`.
const outDir = 'node_modules/.tmp/e2e'

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: { baseURL: 'http://localhost:5174', trace: 'retain-on-failure' },
  webServer: {
    command: `npx vite build --outDir ${outDir} && npx vite preview --outDir ${outDir} --port 5174 --strictPort`,
    url: 'http://localhost:5174',
    env: {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      // The default key of every local Supabase stack. Not a secret.
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
      // No CAPTCHA, even when .env.local has a key.
      VITE_TURNSTILE_SITE_KEY: '',
    },
  },
})
