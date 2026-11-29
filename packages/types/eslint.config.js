import { config as baseConfig } from '@repo/eslint-config/base';

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...baseConfig,
  {
    // Preserve both interface and alias contracts moved from the applications.
    rules: { '@typescript-eslint/consistent-type-definitions': 'off' },
  },
  {
    files: ['src/constants.ts', 'src/config/env/index.ts'],
    // Environment keys and exported constants retain their public names.
    rules: { '@typescript-eslint/naming-convention': 'off' },
  },
  {
    files: ['src/web/lib/openapi-spec.ts'],
    // Retain the existing OpenAPI document contract during this relocation.
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-redundant-type-constituents': 'off',
      '@typescript-eslint/naming-convention': 'off',
    },
  },
  {
    files: ['src/http/response-writer.ts'],
    rules: {
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/no-unnecessary-type-parameters': 'off',
    },
  },
];
