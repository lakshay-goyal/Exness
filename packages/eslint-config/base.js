import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import turboPlugin from 'eslint-plugin-turbo';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Shared correctness rules. Formatting belongs to Prettier. */
export const config = [
  {
    name: 'repo/ignores',
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/out/**',
      '**/.next/**',
      '**/.next-dev/**',
      '**/.open-next/**',
      '**/.turbo/**',
      '**/coverage/**',
      '**/.cache/**',
      '**/.vercel/**',
      '**/.wrangler/**',
      '**/.terraform/**',
      '**/.expo/**',
      '**/web-build/**',
      '**/ios/**',
      '**/android/**',
      '**/board/**',
      '**/generated/**',
      '**/_generated/**',
      '**/*.tsbuildinfo',
      '**/worker-configuration.d.ts',
      '**/next-env.d.ts',
      '**/expo-env.d.ts',
      '.claude/worktrees/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked.map((preset) => ({
    ...preset,
    files: ['**/*.{ts,tsx,mts,cts}'],
  })),
  {
    name: 'repo/javascript',
    files: ['**/*.{js,jsx,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    name: 'repo/correctness',
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error',
    },
    plugins: { 'simple-import-sort': simpleImportSort, turbo: turboPlugin },
    rules: {
      'array-callback-return': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-console': ['error', { allow: ['info', 'warn', 'error'] }],
      'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
      'no-eval': 'error',
      'no-implicit-coercion': 'error',
      'no-param-reassign': ['error', { props: false }],
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'turbo/no-undeclared-env-vars': 'error',
    },
  },
  {
    name: 'repo/typescript',
    files: ['**/*.{ts,tsx,mts,cts}'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'separate-type-imports' },
      ],
      '@typescript-eslint/consistent-type-exports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-confusing-void-expression': [
        'error',
        {
          ignoreArrowShorthand: true,
          ignoreVoidOperator: true,
          ignoreVoidReturningFunctions: true,
        },
      ],
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true, allowBoolean: true },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-expect-error': 'allow-with-description',
          minimumDescriptionLength: 10,
        },
      ],
      // Generic API wrappers and static utility classes are existing repository patterns.
      '@typescript-eslint/no-unnecessary-type-parameters': 'off',
      '@typescript-eslint/no-extraneous-class': ['error', { allowStaticOnly: true }],
    },
  },
  // Keep last so lint fixes and Prettier cannot disagree about whitespace/style.
  eslintConfigPrettier,
];
