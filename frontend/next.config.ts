import type { NextConfig } from 'next';

// next dev otherwise scaffolds AGENTS.md/CLAUDE.md into the project on every start
const nextConfig: NextConfig = { agentRules: false };

export default nextConfig;
