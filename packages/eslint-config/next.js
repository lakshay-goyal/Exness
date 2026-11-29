import { fileURLToPath } from 'node:url';

import pluginNext from '@next/eslint-plugin-next';

export const nextPlugin = { '@next/next': pluginNext };

export const nextRules = [
  {
    name: 'repo/next',
    plugins: nextPlugin,
    settings: {
      next: { rootDir: fileURLToPath(new URL('../../apps/web-trading-client/', import.meta.url)) },
    },
    rules: {
      ...pluginNext.configs.recommended.rules,
      ...pluginNext.configs['core-web-vitals'].rules,
    },
  },
];
