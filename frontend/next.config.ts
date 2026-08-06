import type { NextConfig } from 'next';

// baked into the browser bundle at build time, so a build without it would silently point nowhere
if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not set — copy .env.example to .env.local');
}

const nextConfig: NextConfig = {
  output: 'standalone',
  // next dev otherwise scaffolds AGENTS.md/CLAUDE.md into the project on every start
  agentRules: false,
};

export default nextConfig;
