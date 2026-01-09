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
      // 关键：添加 Istanbul 插桩插件
      istanbul({
        include: ['src/**/*'],
        exclude: ['node_modules', 'tests/', 'src/**/*.test.ts'],
        extension: ['.ts', '.tsx'],
        requireEnv: false, // 强制开启插桩，不依赖环境变量
        forceBuildInstrument: true,
      }),
    ],
    test: {
      include: ['src/**/*.test.ts'],
      exclude: ['src/hooks/**/*.test.ts'],
      setupFiles: ['./tests/apply-migrations.ts'],
      coverage: {
        enabled: true,
        provider: 'istanbul' as const,
        all: true, // 包含所有文件，检测未被测试覆盖的文件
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
      // 关键：强制内联服务端依赖，确保代码经过转换管道
      server: {
        deps: {
          inline: [/src\/.*/], // 强制内联 src 目录
        },
      },
      poolOptions: {
        workers: {
          main: './tests/test-worker.ts',
          wrangler: { configPath: './wrangler.jsonc' },
          miniflare: {
            bindings: { TEST_MIGRATIONS: migrations },
            compatibilityFlags: ['nodejs_compat'],
          },
        },
      },
    },
    // 确保 Source Map 开启
    build: {
      sourcemap: true,
    },
  }
})
