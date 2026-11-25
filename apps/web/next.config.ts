import type { NextConfig } from 'next';

// Static export: every page is a client component, so the whole site is
// prebuilt HTML/JS in `out/` and served by Cloudflare Workers Static Assets
// (free, no server runtime). /api/* on the same origin goes to the Worker.
const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
