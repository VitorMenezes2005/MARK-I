import { execSync } from 'node:child_process'
import { defineConfig } from 'vitest/config'

// Exige o Supabase local no ar: npm run db:start.
// Os valores vêm do CLI em memória; nada é gravado nem mostrado.
const status = JSON.parse(
  execSync('npx supabase status --output json', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }),
) as { API_URL: string; PUBLISHABLE_KEY: string }

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.integration.test.ts'],
    env: {
      VITE_SUPABASE_URL: status.API_URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
    },
  },
})
