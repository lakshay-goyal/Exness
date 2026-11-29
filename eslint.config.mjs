import { fileURLToPath } from 'node:url';

import { config as baseConfig } from '@repo/eslint-config/base';
import { nextPlugin, nextRules } from '@repo/eslint-config/next-js';
import { reactRules } from '@repo/eslint-config/react-internal';
import { defineConfig } from 'eslint/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig([
  ...baseConfig,
  // Next.js 15 checks the config file itself when detecting its plugin.
  // Register globally while keeping all framework rules scoped to apps/web-trading-client.
  { name: 'repo/framework-plugins', plugins: nextPlugin },
  {
    name: 'repo/project-root',
    files: ['**/*.{ts,tsx,mts,cts}'],
    languageOptions: { parserOptions: { tsconfigRootDir: rootDir } },
  },
  {
    files: [
      'apps/{web-trading-client,mobile-trading-client}/**/*.{ts,tsx,js,jsx}',
      'packages/web-ui/**/*.{ts,tsx}',
    ],
    extends: reactRules,
  },
  { files: ['apps/web-trading-client/**/*.{ts,tsx,js,jsx}'], extends: nextRules },
  {
    name: 'repo/shared-contracts',
    files: ['apps/**/*.{ts,tsx}', 'packages/*/src/**/*.{ts,tsx}'],
    ignores: ['packages/shared-contracts/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSInterfaceDeclaration, TSTypeAliasDeclaration',
          message:
            'Define named contracts in @repo/shared-contracts and import them with import type.',
        },
      ],
    },
  },
  {
    name: 'repo/tests',
    files: ['packages/automated-tests/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.type='MemberExpression'][callee.property.name=/^(only|skip)$/][callee.object.name=/^(describe|test|it)$/]",
          message: 'Committed test suites must not be focused or skipped.',
        },
      ],
    },
  },
  {
    name: 'repo/worker',
    files: ['apps/trading-api/src/{worker,engine-container}.ts'],
    languageOptions: {
      parserOptions: {
        projectService: false,
        project: './apps/trading-api/tsconfig.worker.json',
        tsconfigRootDir: rootDir,
      },
    },
  },
  {
    name: 'repo/scripts',
    files: ['scripts/**/*.ts'],
    languageOptions: {
      parserOptions: {
        projectService: false,
        project: './tsconfig.scripts.json',
      },
    },
    rules: { 'no-console': 'off' }, // Setup/maintenance CLIs report progress to stdout.
  },
]);
