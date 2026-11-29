import { fileURLToPath } from 'node:url';

import { defineConfig } from 'eslint/config';

import { config as baseConfig } from './packages/eslint-config/base.js';
import { nextPlugin, nextRules } from './packages/eslint-config/next.js';
import { reactRules } from './packages/eslint-config/react-internal.js';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig([
  ...baseConfig,
  // Next.js 15 checks the config file itself when detecting its plugin.
  // Register globally while keeping all framework rules scoped to apps/web.
  { name: 'repo/framework-plugins', plugins: nextPlugin },
  {
    name: 'repo/project-root',
    files: ['**/*.{ts,tsx,mts,cts}'],
    languageOptions: { parserOptions: { tsconfigRootDir: rootDir } },
  },
  {
    files: ['apps/{web,mobile}/**/*.{ts,tsx,js,jsx}', 'packages/ui/**/*.{ts,tsx}'],
    extends: reactRules,
  },
  { files: ['apps/web/**/*.{ts,tsx,js,jsx}'], extends: nextRules },
  {
    name: 'repo/shared-contracts',
    files: ['apps/**/*.{ts,tsx}', 'packages/*/src/**/*.{ts,tsx}'],
    ignores: ['packages/types/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSInterfaceDeclaration, TSTypeAliasDeclaration',
          message: 'Define named contracts in @repo/types and import them with import type.',
        },
      ],
    },
  },
  {
    name: 'repo/tests',
    files: ['packages/test-cases/**/*.test.{ts,tsx}'],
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
    files: ['apps/Backend/src/{worker,engine-container}.ts'],
    languageOptions: {
      parserOptions: {
        projectService: false,
        project: './apps/Backend/tsconfig.worker.json',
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
