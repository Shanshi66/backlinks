import path from 'node:path'
import {
  defineWorkersConfig,
  readD1Migrations,
} from '@cloudflare/vitest-pool-workers/config'
import tsconfigPaths from 'vite-tsconfig-paths'
import istanbul from 'vite-plugin-istanbul'

export default defineWorkersConfig(async () => {
  // Read all migrations in the `src/db/migrations` directory
  const migrationsPath = path.join(__dirname, 'src/db/migrations')
  const migrations = await readD1Migrations(migrationsPath)

  return {
    plugins: [
      tsconfigPaths(),
      istanbul({
        include: ['src/**/*'],
        exclude: ['node_modules', 'tests/', 'src/**/*.test.ts'],
        extension: ['.ts', '.tsx'],
      }),
    ],
    test: {
      include: ['src/**/*.test.ts'],
      exclude: ['src/hooks/**/*.test.ts'],
      setupFiles: ['./tests/apply-migrations.ts'],
      coverage: {
        enabled: true,
        provider: 'istanbul' as const,
        include: ['src/**/*.ts'],
        exclude: [
          'src/**/*.test.ts',
          'src/hooks/**/*',
          'src/db/migrations/**/*',
          'src/db/schema.ts',
          'src/db/index.ts',
          'src/routes/**/*',
          'src/components/**/*',
          'src/routeTree.gen.ts',
        ],
        reporter: ['text', 'html', 'json'],
        reportsDirectory: './coverage',
      },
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
    build: {
      sourcemap: true,
    },
  }
})
