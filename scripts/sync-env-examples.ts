import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');
const examples = [
  ['services.env.example', '.env.example'],
  ['worker.env.example', 'apps/trading-api/.dev.vars.example'],
  ['web.env.example', 'apps/web-trading-client/.env.example'],
  ['mobile.env.example', 'apps/mobile-trading-client/.env.example'],
  ['convex.env.example', 'packages/trading-database/.env.example'],
] as const;

for (const [source, destination] of examples) {
  writeFileSync(
    resolve(root, destination),
    readFileSync(resolve(root, 'packages/utils/env', source), 'utf8'),
  );
}

console.log('Synced environment examples from packages/utils/env.');
