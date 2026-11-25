import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import type { NextConfig } from 'next';

// Static export: every page is a client component, so the whole site is
// prebuilt HTML/JS in `out/` and served by Cloudflare Workers Static Assets
// (free, no server runtime). /api/* on the same origin goes to the Worker.
const nextConfig = (phase: string): NextConfig => ({
  output: 'export',
  // `next dev` gets its own build dir: a `next build` (CI checks, static
  // export) wipes and rewrites `.next`, which otherwise breaks a running dev
  // server with ENOENT on build-manifest.json.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
});

export default nextConfig;
