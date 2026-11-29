import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

// Local development only: load the repository-root .env for Bun processes
// started from an app directory (turbo dev). Imported by the Bun/Node
// entrypoints, never by the Cloudflare Worker. Existing variables win, so
// Docker Compose / container env vars are never overridden.
const rootEnv = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../.env');

if (existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv, override: false, quiet: true });
}
