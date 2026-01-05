import path from 'node:path'
import {
  defineWorkersConfig,
  readD1Migrations,
} from '@cloudflare/vitest-pool-workers/config'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineWorkersConfig(async () => {
  // Read all migrations in the `drizzle` directory
  const migrationsPath = path.join(__dirname, 'drizzle')
  const migrations = await readD1Migrations(migrationsPath)

  return {
    plugins: [tsconfigPaths()],
    test: {
      include: ['src/**/*.test.ts'],
      exclude: ['src/hooks/**/*.test.ts'],
      setupFiles: ['./tests/apply-migrations.ts'],
      poolOptions: {
        workers: {
          main: './tests/test-worker.ts',
          wrangler: { configPath: './wrangler.jsonc' },
          miniflare: {
            bindings: { TEST_MIGRATIONS: migrations },
          },
        },
      },
    },
  }
})
